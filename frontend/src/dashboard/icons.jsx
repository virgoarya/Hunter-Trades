const S = ({ size = 16, children, className = '', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" {...rest}>
    {children}
  </svg>
);

export const IconChevronDown = (p) => <S {...p}><path d="m6 9 6 6 6-6"/></S>;
export const IconChevronLeft = (p) => <S {...p}><path d="m15 18-6-6 6-6"/></S>;
export const IconChevronRight = (p) => <S {...p}><path d="m9 18 6-6-6-6"/></S>;
export const IconCalendar = (p) => <S {...p}><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></S>;
export const IconSliders = (p) => <S {...p}><path d="M4 6h9M15 6h5M4 12h3M9 12h11M4 18h7M13 18h7"/><circle cx="14" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="12" cy="18" r="2"/></S>;
export const IconInfo = (p) => <S {...p}><circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/></S>;
export const IconMore = (p) => <S {...p}><circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none"/></S>;
export const IconTrendUp = (p) => <S {...p}><path d="m3 17 6-6 4 4 7-8"/><path d="M14 7h6v6"/></S>;
export const IconTrendDown = (p) => <S {...p}><path d="m3 7 6 6 4-4 7 8"/><path d="M14 17h6v-6"/></S>;
export const IconX = (p) => <S {...p}><path d="M18 6 6 18M6 6l12 12"/></S>;
export const IconCheck = (p) => <S {...p}><path d="m20 6-11 11-5-5"/></S>;
export const IconGrip = (p) => <S {...p}><circle cx="8" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="18" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="18" r="1" fill="currentColor" stroke="none"/></S>;
export const IconEye = (p) => <S {...p}><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.8"/></S>;
export const IconEyeOff = (p) => <S {...p}><path d="M3 3l18 18"/><path d="M10.58 10.58a2 2 0 1 0 2.83 2.83"/><path d="M9.36 5.37A10.94 10.94 0 0 1 12 5c6.5 0 10 7 10 7a15.66 15.66 0 0 1-3.83 4.42M6.61 6.61A15.42 15.42 0 0 0 2 12s3.5 7 10 7a10.58 10.58 0 0 0 5.39-1.39"/></S>;
export const IconTag = (p) => <S {...p}><path d="M20.59 13.41 11 3.83A2 2 0 0 0 9.59 3H4a1 1 0 0 0-1 1v5.59c0 .53.21 1.04.59 1.41l9.58 9.59a2 2 0 0 0 2.83 0l4.59-4.59a2 2 0 0 0 0-2.83Z"/><circle cx="7.5" cy="7.5" r="1" fill="currentColor" stroke="none"/></S>;
export const IconDollar = (p) => <S {...p}><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></S>;
export const IconLayout = (p) => <S {...p}><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></S>;export const IconPencil = (p) => <S {...p}><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></S>;
export const IconRefresh = (p) => <S {...p}><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/></S>;
