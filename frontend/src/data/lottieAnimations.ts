/**
 * Compact, self-contained Bodymovin/Lottie JSON animation for
 * Drawn Checkmark + Paper Plane (Contact form submitted feedback).
 */

export const PAPER_PLANE_CHECK_LOTTIE: Record<string, unknown> = {
  v: '5.7.4',
  fr: 60,
  ip: 0,
  op: 96,
  w: 180,
  h: 120,
  nm: 'PaperPlaneCheck',
  ddd: 0,
  assets: [],
  layers: [
    // Drawn teal checkmark circle & tick
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'Checkmark',
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [52, 62, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      ao: 0,
      shapes: [
        {
          ty: 'gr',
          nm: 'CheckGroup',
          it: [
            {
              ind: 0,
              ty: 'sh',
              nm: 'Ring',
              ks: {
                a: 0,
                k: {
                  i: [
                    [-16, 0],
                    [0, -16],
                    [16, 0],
                    [0, 16],
                  ],
                  o: [
                    [16, 0],
                    [0, 16],
                    [-16, 0],
                    [0, -16],
                  ],
                  v: [
                    [0, -28],
                    [28, 0],
                    [0, 28],
                    [-28, 0],
                  ],
                  c: true,
                },
              },
            },
            {
              ind: 1,
              ty: 'sh',
              nm: 'Tick',
              ks: {
                a: 0,
                k: {
                  i: [
                    [0, 0],
                    [0, 0],
                    [0, 0],
                  ],
                  o: [
                    [0, 0],
                    [0, 0],
                    [0, 0],
                  ],
                  v: [
                    [-12, 1],
                    [-3, 10],
                    [14, -9],
                  ],
                  c: false,
                },
              },
            },
            {
              ty: 'tm',
              s: { a: 0, k: 0 },
              e: {
                a: 1,
                k: [
                  { t: 0, s: [0], e: [100], i: { x: [0.22], y: [1] }, o: { x: [0.36], y: [0] } },
                  { t: 42, s: [100] },
                ],
              },
              o: { a: 0, k: 0 },
              m: 1,
              nm: 'Trim',
            },
            {
              ty: 'st',
              c: { a: 0, k: [0.106, 0.6, 0.545, 1] },
              o: { a: 0, k: 100 },
              w: { a: 0, k: 3.5 },
              lc: 2,
              lj: 2,
              nm: 'TealStroke',
            },
            {
              ty: 'tr',
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 },
            },
          ],
        },
      ],
      ip: 0,
      op: 96,
      st: 0,
    },
    // Flight trail dashed curve
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: 'FlightTrail',
      sr: 1,
      ks: {
        o: { a: 0, k: 85 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [0, 0, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      ao: 0,
      shapes: [
        {
          ty: 'gr',
          nm: 'TrailGroup',
          it: [
            {
              ind: 0,
              ty: 'sh',
              nm: 'Curve',
              ks: {
                a: 0,
                k: {
                  i: [
                    [0, 0],
                    [-16, 10],
                    [-18, 6],
                  ],
                  o: [
                    [16, -6],
                    [16, -10],
                    [0, 0],
                  ],
                  v: [
                    [82, 74],
                    [114, 58],
                    [146, 40],
                  ],
                  c: false,
                },
              },
            },
            {
              ty: 'tm',
              s: { a: 0, k: 0 },
              e: {
                a: 1,
                k: [
                  { t: 20, s: [0], e: [100], i: { x: [0.22], y: [1] }, o: { x: [0.36], y: [0] } },
                  { t: 74, s: [100] },
                ],
              },
              o: { a: 0, k: 0 },
              m: 1,
              nm: 'TrailTrim',
            },
            {
              ty: 'st',
              c: { a: 0, k: [0.69, 0.553, 0.341, 1] },
              o: { a: 0, k: 100 },
              w: { a: 0, k: 2 },
              lc: 2,
              lj: 2,
              d: [
                { n: 'd', nm: 'dash', v: { a: 0, k: 4 } },
                { n: 'g', nm: 'gap', v: { a: 0, k: 5 } },
              ],
              nm: 'SepiaDash',
            },
            {
              ty: 'tr',
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 },
            },
          ],
        },
      ],
      ip: 0,
      op: 96,
      st: 0,
    },
    // Coral paper plane gliding in
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: 'PaperPlane',
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: 18, s: [0], e: [100] },
            { t: 30, s: [100] },
          ],
        },
        r: {
          a: 1,
          k: [
            { t: 20, s: [-18], e: [-6] },
            { t: 78, s: [-6] },
          ],
        },
        p: {
          a: 1,
          k: [
            {
              t: 20,
              s: [88, 72, 0],
              e: [148, 38, 0],
              i: { x: 0.22, y: 1 },
              o: { x: 0.36, y: 0 },
            },
            { t: 78, s: [148, 38, 0] },
          ],
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      ao: 0,
      shapes: [
        {
          ty: 'gr',
          nm: 'PlaneShape',
          it: [
            {
              ind: 0,
              ty: 'sh',
              nm: 'Wing',
              ks: {
                a: 0,
                k: {
                  i: [
                    [0, 0],
                    [0, 0],
                    [0, 0],
                    [0, 0],
                  ],
                  o: [
                    [0, 0],
                    [0, 0],
                    [0, 0],
                    [0, 0],
                  ],
                  v: [
                    [-16, -8],
                    [18, -2],
                    [-10, 12],
                    [-8, 2],
                  ],
                  c: true,
                },
              },
            },
            {
              ty: 'st',
              c: { a: 0, k: [1, 0.435, 0.38, 1] },
              o: { a: 0, k: 100 },
              w: { a: 0, k: 2.6 },
              lc: 2,
              lj: 2,
              nm: 'CoralPlaneStroke',
            },
            {
              ty: 'fl',
              c: { a: 0, k: [1, 0.435, 0.38, 1] },
              o: { a: 0, k: 24 },
              nm: 'CoralFill',
            },
            {
              ty: 'tr',
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 },
            },
          ],
        },
      ],
      ip: 0,
      op: 96,
      st: 0,
    },
  ],
};
