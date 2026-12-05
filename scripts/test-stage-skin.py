import gzip
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('stage_skin', ROOT / 'scripts/build-stage-skin.py')
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

class StageSkinTest(unittest.TestCase):
    def test_pack_preserves_arrows_and_places_named_sprites(self):
        with tempfile.TemporaryDirectory() as tmp:
            source, out = Path(tmp) / 'input', Path(tmp) / 'output'
            source.mkdir()
            for filename in ['stage.png', *(name for name, _ in mod.SPRITES)]:
                Image.new('RGBA', (80, 40), (24, 112, 220, 255)).save(source / filename)
            mod.build(source, out)
            data = json.loads(gzip.decompress((out / 'fnf-stage-data.gz').read_bytes()))
            base = json.loads(gzip.decompress((ROOT / 'assets/skin/fnf-classic-data.gz').read_bytes()))
            self.assertEqual(data['sprites'][:len(base['sprites'])], base['sprites'])
            self.assertEqual((data['width'], data['height']), (2048, 2048))
            self.assertEqual(len({s['name'] for s in data['sprites']}), len(data['sprites']))
            expected = {'FNF_STAGE', *(name for _, name in mod.SPRITES)}
            self.assertTrue(expected.issubset({s['name'] for s in data['sprites']}))
            atlas = Image.open(out / 'fnf-stage-texture.png')
            self.assertEqual(atlas.size, (2048, 2048))
            for s in data['sprites']:
                self.assertLessEqual(s['x'] + s['w'], atlas.width)
                self.assertLessEqual(s['y'] + s['h'], atlas.height)
            self.assertEqual(atlas.getpixel((1536, 288)), (24, 112, 220, 255))
            self.assertEqual(atlas.getpixel((1024, 608))[3], 0)

    def test_missing_input_does_not_create_output(self):
        with tempfile.TemporaryDirectory() as tmp:
            source, out = Path(tmp) / 'input', Path(tmp) / 'output'
            source.mkdir()
            with self.assertRaisesRegex(ValueError, 'stage.png'):
                mod.build(source, out)
            self.assertFalse(out.exists())

if __name__ == '__main__':
    unittest.main()
