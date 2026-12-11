export const AGE_GROUPS = {
  SENIOR: { id: 'SENIOR', label: 'Senior Open (18+)' },
  GROUP_1: { id: 'GROUP_1', label: 'Junior Group I (15–17 yrs)' },
  GROUP_2: { id: 'GROUP_2', label: 'Sub-Junior Group II (12–14 yrs)' }
};

export const SFI_EVENTS = {
  LCM: {
    "100_FREE_M": {
      name: "100m Freestyle",
      category: "Men",
      distance: 100,
      finaBase: 46.80,
      sfiRecord: 49.47,
      sfiHolder: "Srihari Nataraj",
      cuts: { SENIOR: 52.80, GROUP_1: 54.40, GROUP_2: 57.90 },
      presetSplits: [23.85, 25.62],
      presetStrokes: [32, 36]
    },
    "200_FREE_M": {
      name: "200m Freestyle",
      category: "Men",
      distance: 200,
      finaBase: 102.00, // 1:42.00
      sfiRecord: 108.13, // 1:48.13
      sfiHolder: "Srihari Nataraj",
      cuts: { SENIOR: 115.50, GROUP_1: 119.20, GROUP_2: 126.80 },
      presetSplits: [25.40, 27.30, 27.85, 27.58],
      presetStrokes: [30, 33, 34, 35]
    },
    "400_FREE_M": {
      name: "400m Freestyle",
      category: "Men",
      distance: 400,
      finaBase: 220.07, // 3:40.07
      sfiRecord: 232.55, // 3:52.55
      sfiHolder: "Aryan Nehra",
      cuts: { SENIOR: 246.00, GROUP_1: 254.00, GROUP_2: 268.50 },
      presetSplits: [27.10, 29.15, 29.40, 29.50, 29.45, 29.60, 29.45, 28.90],
      presetStrokes: [29, 31, 31, 32, 32, 32, 33, 34]
    },
    "100_BACK_M": {
      name: "100m Backstroke",
      category: "Men",
      distance: 100,
      finaBase: 51.60,
      sfiRecord: 53.77,
      sfiHolder: "Srihari Nataraj",
      cuts: { SENIOR: 58.90, GROUP_1: 60.80, GROUP_2: 64.90 },
      presetSplits: [26.12, 27.65],
      presetStrokes: [31, 34]
    },
    "200_FLY_M": {
      name: "200m Butterfly",
      category: "Men",
      distance: 200,
      finaBase: 110.34, // 1:50.34
      sfiRecord: 116.38, // 1:56.38
      sfiHolder: "Sajan Prakash",
      cuts: { SENIOR: 125.20, GROUP_1: 129.80, GROUP_2: 138.00 },
      presetSplits: [26.30, 29.20, 30.10, 30.78],
      presetStrokes: [17, 19, 20, 21]
    },
    "100_FREE_F": {
      name: "100m Freestyle",
      category: "Women",
      distance: 100,
      finaBase: 51.71,
      sfiRecord: 56.71,
      sfiHolder: "Dhinidhi Desinghu",
      cuts: { SENIOR: 60.50, GROUP_1: 61.80, GROUP_2: 64.50 },
      presetSplits: [27.45, 29.26],
      presetStrokes: [35, 38]
    },
    "200_FREE_F": {
      name: "200m Freestyle",
      category: "Women",
      distance: 200,
      finaBase: 112.85, // 1:52.85
      sfiRecord: 122.42, // 2:02.42
      sfiHolder: "Dhinidhi Desinghu",
      cuts: { SENIOR: 130.00, GROUP_1: 133.40, GROUP_2: 139.50 },
      presetSplits: [28.60, 31.10, 31.52, 31.20],
      presetStrokes: [33, 36, 37, 38]
    }
  },
  SCM: {
    "100_FREE_M": {
      name: "100m Freestyle (25m)",
      category: "Men",
      distance: 100,
      finaBase: 44.84,
      sfiRecord: 48.20,
      sfiHolder: "Srihari Nataraj",
      cuts: { SENIOR: 51.40, GROUP_1: 53.00, GROUP_2: 56.20 },
      presetSplits: [23.10, 25.10],
      presetStrokes: [28, 31]
    },
    "200_FREE_M": {
      name: "200m Freestyle (25m)",
      category: "Men",
      distance: 200,
      finaBase: 99.37, // 1:39.37
      sfiRecord: 105.60, // 1:45.60
      sfiHolder: "Srihari Nataraj",
      cuts: { SENIOR: 112.80, GROUP_1: 116.50, GROUP_2: 123.50 },
      presetSplits: [24.80, 26.75, 27.15, 26.90],
      presetStrokes: [26, 29, 30, 30]
    }
  }
};
