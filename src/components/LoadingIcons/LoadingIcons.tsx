import React from 'react';

export type LoadingIconType = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface LoadingIconsProps
  extends Omit<React.SVGAttributes<SVGSVGElement>, 'type' | 'color'> {
  /** Which of the 8 built-in spinners to render. Default: 1. */
  type?: LoadingIconType;
  /** Height in pixels. Width auto-scales to preserve aspect ratio. Default: 40. */
  size?: number;
  /** Any CSS color. Default: "currentColor" so it inherits from text color. */
  color?: string;
  /** Animation speed multiplier (2 = twice as fast). Default: 1. */
  speed?: number;
  /** Accessible label. Default: "Loading". */
  title?: string;
}

const VIEW_BOX: Record<LoadingIconType, { w: number; h: number }> = {
  1: { w: 40, h: 40 },
  2: { w: 50, h: 50 },
  3: { w: 50, h: 50 },
  4: { w: 24, h: 24 },
  5: { w: 24, h: 30 },
  6: { w: 24, h: 30 },
  7: { w: 24, h: 30 },
  8: { w: 24, h: 30 },
};

export const LoadingIcons = ({
  type = 1,
  size = 40,
  color = 'currentColor',
  speed = 1,
  title = 'Loading',
  className,
  style,
  ...rest
}: LoadingIconsProps) => {
  const vb = VIEW_BOX[type];
  const height = size;
  const width = Math.round(size * (vb.w / vb.h));
  const dur = (s: number) => `${s / speed}s`;
  const begin = (s: number) => `${s / speed}s`;

  const svgProps = {
    xmlns: 'http://www.w3.org/2000/svg',
    width,
    height,
    viewBox: `0 0 ${vb.w} ${vb.h}`,
    role: 'status' as const,
    'aria-label': title,
    className,
    style,
    ...rest,
  };

  switch (type) {
    case 1:
      return (
        <svg {...svgProps}>
          <path
            opacity="0.2"
            fill={color}
            d="M20.201,5.169c-8.254,0-14.946,6.692-14.946,14.946c0,8.255,6.692,14.946,14.946,14.946 s14.946-6.691,14.946-14.946C35.146,11.861,28.455,5.169,20.201,5.169z M20.201,31.749c-6.425,0-11.634-5.208-11.634-11.634 c0-6.425,5.209-11.634,11.634-11.634c6.425,0,11.633,5.209,11.633,11.634C31.834,26.541,26.626,31.749,20.201,31.749z"
          />
          <path
            fill={color}
            d="M26.013,10.047l1.654-2.866c-2.198-1.272-4.743-2.012-7.466-2.012h0v3.312h0 C22.32,8.481,24.301,9.057,26.013,10.047z"
          >
            <animateTransform
              attributeType="xml"
              attributeName="transform"
              type="rotate"
              from="0 20 20"
              to="360 20 20"
              dur={dur(0.5)}
              repeatCount="indefinite"
            />
          </path>
        </svg>
      );

    case 2:
      return (
        <svg {...svgProps}>
          <path
            fill={color}
            d="M25.251,6.461c-10.318,0-18.683,8.365-18.683,18.683h4.068c0-8.071,6.543-14.615,14.615-14.615V6.461z"
          >
            <animateTransform
              attributeType="xml"
              attributeName="transform"
              type="rotate"
              from="0 25 25"
              to="360 25 25"
              dur={dur(0.6)}
              repeatCount="indefinite"
            />
          </path>
        </svg>
      );

    case 3:
      return (
        <svg {...svgProps}>
          <path
            fill={color}
            d="M43.935,25.145c0-10.318-8.364-18.683-18.683-18.683c-10.318,0-18.683,8.365-18.683,18.683h4.068c0-8.071,6.543-14.615,14.615-14.615c8.072,0,14.615,6.543,14.615,14.615H43.935z"
          >
            <animateTransform
              attributeType="xml"
              attributeName="transform"
              type="rotate"
              from="0 25 25"
              to="360 25 25"
              dur={dur(0.6)}
              repeatCount="indefinite"
            />
          </path>
        </svg>
      );

    case 4:
      return (
        <svg {...svgProps}>
          {[0, 10, 20].map((x, i) => (
            <rect key={x} x={x} y="0" width="4" height="7" fill={color}>
              <animateTransform
                attributeType="xml"
                attributeName="transform"
                type="scale"
                values="1,1; 1,3; 1,1"
                begin={begin(i * 0.2)}
                dur={dur(0.6)}
                repeatCount="indefinite"
              />
            </rect>
          ))}
        </svg>
      );

    case 5:
      return (
        <svg {...svgProps}>
          {[0, 10, 20].map((x, i) => (
            <rect key={x} x={x} y="0" width="4" height="10" fill={color}>
              <animateTransform
                attributeType="xml"
                attributeName="transform"
                type="translate"
                values="0 0; 0 20; 0 0"
                begin={begin(i * 0.2)}
                dur={dur(0.6)}
                repeatCount="indefinite"
              />
            </rect>
          ))}
        </svg>
      );

    case 6:
      return (
        <svg {...svgProps}>
          {[0, 10, 20].map((x, i) => (
            <rect key={x} x={x} y="13" width="4" height="5" fill={color}>
              <animate
                attributeName="height"
                attributeType="XML"
                values="5;21;5"
                begin={begin(i * 0.15)}
                dur={dur(0.6)}
                repeatCount="indefinite"
              />
              <animate
                attributeName="y"
                attributeType="XML"
                values="13; 5; 13"
                begin={begin(i * 0.15)}
                dur={dur(0.6)}
                repeatCount="indefinite"
              />
            </rect>
          ))}
        </svg>
      );

    case 7:
      return (
        <svg {...svgProps}>
          {[0, 7, 14].map((x, i) => (
            <rect key={x} x={x} y="0" width="4" height="20" fill={color}>
              <animate
                attributeName="opacity"
                attributeType="XML"
                values="1; .2; 1"
                begin={begin(i * 0.2)}
                dur={dur(0.6)}
                repeatCount="indefinite"
              />
            </rect>
          ))}
        </svg>
      );

    case 8:
      return (
        <svg {...svgProps}>
          {[0, 8, 16].map((x, i) => (
            <rect
              key={x}
              x={x}
              y="10"
              width="4"
              height="10"
              fill={color}
              opacity="0.2"
            >
              <animate
                attributeName="opacity"
                attributeType="XML"
                values="0.2; 1; .2"
                begin={begin(i * 0.15)}
                dur={dur(0.6)}
                repeatCount="indefinite"
              />
              <animate
                attributeName="height"
                attributeType="XML"
                values="10; 20; 10"
                begin={begin(i * 0.15)}
                dur={dur(0.6)}
                repeatCount="indefinite"
              />
              <animate
                attributeName="y"
                attributeType="XML"
                values="10; 5; 10"
                begin={begin(i * 0.15)}
                dur={dur(0.6)}
                repeatCount="indefinite"
              />
            </rect>
          ))}
        </svg>
      );

    default:
      return null;
  }
};
