import unittest
from build_data import extract


class TestData(unittest.TestCase):
    def test_dates_duplicates_and_missing(self):
        data = """#YY MM DD hh mm WSPD WVHT
#yr mo dy hr mn m/s m
2024 04 30 23 40 6.5 1.25
2024 05 01 00 10 6.5 1.25
2024 05 01 00 10 6.5 1.25
2024 05 01 00 40 99.0 1.25
2024 05 01 01 10 3.5 99.00
2024 06 02 03 40 MM 1.25
2024 07 31 23 40 2.1 0.15
2024 08 01 00 10 1.2 1.20"""
        days = extract(iter(data.splitlines()))
        self.assertEqual(len(days), 92)
        self.assertEqual(days[0], [65, 125])
        self.assertEqual(days[-1], [21, 15])
        self.assertFalse(any(days[1:-1]))
