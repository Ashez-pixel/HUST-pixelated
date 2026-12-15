import unittest
from world.symmetry import mirror_rows


class TestMirror(unittest.TestCase):
    def test_axis(self):
        self.assertEqual(mirror_rows({'right':['AB','CD'],'axis':'12'}),
                         [['BA1AB','DC2CD']])
        self.assertEqual(mirror_rows({'right':['AB']}), [['BAAB']])

    def test_wing_order_and_one_sided_change(self):
        spec={'right':['AB'],'wings':[['CD'],['EF']],'exceptions':[[0,0,1,'-']]}
        self.assertEqual(mirror_rows(spec),[['F-'],['DC'],['BAAB'],['CD'],['EF']])
        self.assertEqual(spec['wings'][1],['EF'])

    def test_bad_axis(self):
        with self.assertRaises(ValueError):
            mirror_rows({'right':['AB'],'axis':'12'})
