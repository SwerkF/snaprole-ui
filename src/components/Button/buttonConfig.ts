export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'success' | 'info';
export type ButtonSize = 'sm' | 'md' | 'lg';

export const variantConfig: Record<ButtonVariant, {
  base: string;
  hover: string;
  active: string;
  disabled: string;
}> = {
  primary: {
    base: 'bg-[#FA8112] text-white',
    hover: 'hover:bg-[#e5740f]',
    active: 'active:bg-[#cc670e]',
    disabled: 'disabled:bg-[#FA8112]/50',
  },
  secondary: {
    base: 'bg-white text-gray-700 border border-gray-200',
    hover: 'hover:bg-gray-50 hover:border-gray-300',
    active: 'active:bg-gray-100',
    disabled: 'disabled:bg-white/50 disabled:text-gray-400',
  },
  danger: {
    base: 'bg-[#EE2750] text-white',
    hover: 'hover:bg-[#d41f46]',
    active: 'active:bg-[#bb1b3d]',
    disabled: 'disabled:bg-[#EE2750]/50',
  },
  success: {
    base: 'bg-[#6EC027] text-white',
    hover: 'hover:bg-[#61ab22]',
    active: 'active:bg-[#54961e]',
    disabled: 'disabled:bg-[#6EC027]/50',
  },
  info: {
    base: 'bg-[#00ADEF] text-white',
    hover: 'hover:bg-[#009cd6]',
    active: 'active:bg-[#008abd]',
    disabled: 'disabled:bg-[#00ADEF]/50',
  },
};

export const sizeConfig: Record<ButtonSize, string> = {
  sm: 'px-5 py-2.5 text-sm',
  md: 'px-8 py-4 text-base',
  lg: 'px-10 py-5 text-lg',
};
