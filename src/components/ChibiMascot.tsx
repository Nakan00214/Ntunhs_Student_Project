import React from 'react';

export type MascotType =
  | 'shiba_scale'
  | 'onigiri_tummy'
  | 'heart_pump'
  | 'sugar_fairy'
  | 'sweeper_cat'
  | 'doctor_shiba';

interface ChibiMascotProps {
  type: MascotType;
  mood?: 'happy' | 'warning' | 'danger';
  comment?: string;
  size?: number;
}

export const ChibiMascot: React.FC<ChibiMascotProps> = ({
  type,
  mood = 'happy',
  comment,
  size = 96,
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 my-2 select-none">
      {/* 16-Bit RPG Party Companion Portrait Frame */}
      <div
        style={{ width: size, height: size }}
        className="relative shrink-0 flex items-center justify-center p-2 rounded-lg bg-[#111834] border-2 border-[#E4BE64] shadow-[inset_0_0_0_2px_#080C1C,3px_3px_0_#05070F] hover:scale-105 transition-transform"
      >
        {/* Render SVG based on type */}
        {type === 'shiba_scale' && (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Shiba Ears */}
            <polygon points="26,38 32,18 45,30" fill="#E89B51" stroke="#3E3024" strokeWidth="2.5" />
            <polygon points="74,38 68,18 55,30" fill="#E89B51" stroke="#3E3024" strokeWidth="2.5" />
            <polygon points="29,34 33,22 41,29" fill="#F8C8A0" />
            <polygon points="71,34 67,22 59,29" fill="#F8C8A0" />

            {/* Shiba Head */}
            <circle cx="50" cy="52" r="32" fill="#E89B51" stroke="#3E3024" strokeWidth="2.5" />
            {/* White Muzzle & Cheeks */}
            <path d="M 28 62 C 28 48, 72 48, 72 62 C 72 74, 28 74, 28 62 Z" fill="#FFFDF9" />
            {/* Eyes */}
            {mood === 'happy' ? (
              <>
                <path d="M 37 48 Q 42 42 47 48" fill="none" stroke="#3E3024" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 53 48 Q 58 42 63 48" fill="none" stroke="#3E3024" strokeWidth="2.5" strokeLinecap="round" />
              </>
            ) : mood === 'warning' ? (
              <>
                <circle cx="42" cy="46" r="3" fill="#3E3024" />
                <circle cx="58" cy="46" r="3" fill="#3E3024" />
                <path d="M 68 38 Q 72 44 68 50" fill="none" stroke="#60A5FA" strokeWidth="2" />
              </>
            ) : (
              <>
                <path d="M 38 48 L 46 44" stroke="#3E3024" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 62 48 L 54 44" stroke="#3E3024" strokeWidth="2.5" strokeLinecap="round" />
                {/* Band-aid on cheek */}
                <rect x="66" y="52" width="10" height="5" rx="2" fill="#FCE7F3" stroke="#F472B6" strokeWidth="1" transform="rotate(25 66 52)" />
              </>
            )}
            {/* Pink Blush Cheeks */}
            <ellipse cx="33" cy="56" rx="5" ry="3" fill="#F4A7B9" opacity="0.8" />
            <ellipse cx="67" cy="56" rx="5" ry="3" fill="#F4A7B9" opacity="0.8" />
            {/* Black Nose */}
            <polygon points="50,56 46,52 54,52" fill="#3E3024" />
            {/* Cute Smile / W mouth */}
            <path d="M 45 61 Q 50 64 50 58 Q 50 64 55 61" fill="none" stroke="#3E3024" strokeWidth="2" strokeLinecap="round" />
            {/* Little Towel / Tape Measure Collar */}
            <rect x="36" y="78" width="28" height="6" rx="3" fill="#6EE7B7" stroke="#3E3024" strokeWidth="2" />
          </svg>
        )}

        {type === 'onigiri_tummy' && (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Rounded Onigiri Rice Body */}
            <path
              d={
                mood === 'danger'
                  ? 'M 50 18 C 78 18, 92 68, 86 82 C 78 92, 22 92, 14 82 C 8 68, 22 18, 50 18 Z'
                  : 'M 50 22 C 72 22, 85 70, 78 82 C 70 90, 30 90, 22 82 C 15 70, 28 22, 50 22 Z'
              }
              fill="#FFFFFF"
              stroke="#3E3024"
              strokeWidth="2.5"
            />
            {/* Seaweed Nori Belt */}
            <rect x="37" y="62" width="26" height="24" rx="4" fill="#2D3B36" />
            {/* Eyes */}
            {mood === 'happy' ? (
              <>
                <path d="M 37 46 Q 42 40 47 46" fill="none" stroke="#3E3024" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 53 46 Q 58 40 63 46" fill="none" stroke="#3E3024" strokeWidth="2.5" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx="42" cy="46" r="3" fill="#3E3024" />
                <circle cx="58" cy="46" r="3" fill="#3E3024" />
              </>
            )}
            {/* Blushing Cheeks */}
            <ellipse cx="32" cy="52" rx="5" ry="3" fill="#F4A7B9" opacity="0.8" />
            <ellipse cx="68" cy="52" rx="5" ry="3" fill="#F4A7B9" opacity="0.8" />
            {/* Mouth */}
            <path d="M 47 52 Q 50 56 53 52" fill="none" stroke="#3E3024" strokeWidth="2" strokeLinecap="round" />
            {/* Little Umeboshi Plum Hat */}
            <circle cx="50" cy="18" r="7" fill="#E11D48" stroke="#3E3024" strokeWidth="2" />
          </svg>
        )}

        {type === 'heart_pump' && (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Chibi Heart Body */}
            <path
              d="M 50 78 C 30 64, 16 48, 16 32 C 16 20, 26 14, 36 14 C 44 14, 48 18, 50 22 C 52 18, 56 14, 64 14 C 74 14, 84 20, 84 32 C 84 48, 70 64, 50 78 Z"
              fill={mood === 'danger' ? '#F87171' : '#F472B6'}
              stroke="#3E3024"
              strokeWidth="2.5"
            />
            {/* Eyes */}
            <circle cx="38" cy="36" r="3" fill="#3E3024" />
            <circle cx="62" cy="36" r="3" fill="#3E3024" />
            {/* Blush */}
            <ellipse cx="30" cy="42" rx="5" ry="3" fill="#FFFFFF" opacity="0.6" />
            <ellipse cx="70" cy="42" rx="5" ry="3" fill="#FFFFFF" opacity="0.6" />
            {/* Mouth */}
            <path d="M 46 44 Q 50 48 54 44" fill="none" stroke="#3E3024" strokeWidth="2" strokeLinecap="round" />
            {/* Water Droplets / Fountain */}
            <circle cx="50" cy="8" r="3" fill="#60A5FA" />
            <circle cx="58" cy="6" r="2" fill="#93C5FD" />
            {/* Water Hose in hands */}
            <path d="M 28 55 Q 50 68 72 55" fill="none" stroke="#60A5FA" strokeWidth="4" strokeLinecap="round" />
          </svg>
        )}

        {type === 'sugar_fairy' && (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Candy Wrapper Body */}
            <circle cx="50" cy="50" r="28" fill="#FDE047" stroke="#3E3024" strokeWidth="2.5" />
            {/* Candy Wings */}
            <polygon points="22,50 6,36 6,64" fill="#FDE68A" stroke="#3E3024" strokeWidth="2" />
            <polygon points="78,50 94,36 94,64" fill="#FDE68A" stroke="#3E3024" strokeWidth="2" />
            {/* Eyes */}
            <path d="M 40 46 Q 44 42 48 46" fill="none" stroke="#3E3024" strokeWidth="2" strokeLinecap="round" />
            <path d="M 52 46 Q 56 42 60 46" fill="none" stroke="#3E3024" strokeWidth="2" strokeLinecap="round" />
            {/* Cheeks */}
            <ellipse cx="36" cy="52" rx="4" ry="2.5" fill="#F472B6" opacity="0.8" />
            <ellipse cx="64" cy="52" rx="4" ry="2.5" fill="#F472B6" opacity="0.8" />
            {/* Smile */}
            <circle cx="50" cy="54" r="2" fill="#3E3024" />
            {/* Tiny Insulin Key Wand */}
            <line x1="68" y1="30" x2="84" y2="18" stroke="#3E3024" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="84" cy="18" r="4" fill="#67E8F9" stroke="#3E3024" strokeWidth="1.5" />
          </svg>
        )}

        {type === 'sweeper_cat' && (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Cat Ears */}
            <polygon points="24,35 32,16 44,28" fill="#FFFFFF" stroke="#3E3024" strokeWidth="2.5" />
            <polygon points="76,35 68,16 56,28" fill="#FFFFFF" stroke="#3E3024" strokeWidth="2.5" />
            <polygon points="27,32 33,20 40,28" fill="#F4A7B9" />
            <polygon points="73,32 67,20 60,28" fill="#F4A7B9" />
            {/* Cat Head */}
            <circle cx="50" cy="52" r="30" fill="#FFFFFF" stroke="#3E3024" strokeWidth="2.5" />
            {/* Green Patrol Cap */}
            <path d="M 32 30 Q 50 16 68 30 Z" fill="#84CC16" stroke="#3E3024" strokeWidth="2" />
            {/* Eyes */}
            <circle cx="40" cy="48" r="3" fill="#3E3024" />
            <circle cx="60" cy="48" r="3" fill="#3E3024" />
            {/* Cat Whiskers */}
            <line x1="22" y1="52" x2="30" y2="52" stroke="#3E3024" strokeWidth="1.5" />
            <line x1="22" y1="56" x2="30" y2="58" stroke="#3E3024" strokeWidth="1.5" />
            <line x1="78" y1="52" x2="70" y2="52" stroke="#3E3024" strokeWidth="1.5" />
            <line x1="78" y1="56" x2="70" y2="58" stroke="#3E3024" strokeWidth="1.5" />
            {/* Cheeks */}
            <ellipse cx="32" cy="54" rx="4" ry="2.5" fill="#F4A7B9" opacity="0.8" />
            <ellipse cx="68" cy="54" rx="4" ry="2.5" fill="#F4A7B9" opacity="0.8" />
            {/* Cute Cat Mouth */}
            <path d="M 46 54 Q 50 56 50 53 Q 50 56 54 54" fill="none" stroke="#3E3024" strokeWidth="2" strokeLinecap="round" />
            {/* Broom Stick */}
            <line x1="74" y1="78" x2="88" y2="40" stroke="#B45309" strokeWidth="3" strokeLinecap="round" />
            <polygon points="70,82 82,82 76,72" fill="#FBBF24" stroke="#3E3024" strokeWidth="1.5" />
          </svg>
        )}

        {type === 'doctor_shiba' && (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Shiba Ears */}
            <polygon points="26,38 32,18 45,30" fill="#E89B51" stroke="#3E3024" strokeWidth="2.5" />
            <polygon points="74,38 68,18 55,30" fill="#E89B51" stroke="#3E3024" strokeWidth="2.5" />
            {/* Shiba Head */}
            <circle cx="50" cy="52" r="30" fill="#E89B51" stroke="#3E3024" strokeWidth="2.5" />
            <path d="M 30 62 C 30 50, 70 50, 70 62 C 70 72, 30 72, 30 62 Z" fill="#FFFDF9" />
            {/* Round Glasses */}
            <circle cx="40" cy="46" r="7" fill="none" stroke="#3E3024" strokeWidth="2" />
            <circle cx="60" cy="46" r="7" fill="none" stroke="#3E3024" strokeWidth="2" />
            <line x1="47" y1="46" x2="53" y2="46" stroke="#3E3024" strokeWidth="2" />
            {/* Eyes inside glasses */}
            <circle cx="40" cy="46" r="2.5" fill="#3E3024" />
            <circle cx="60" cy="46" r="2.5" fill="#3E3024" />
            {/* Blush */}
            <ellipse cx="32" cy="56" rx="4" ry="2.5" fill="#F4A7B9" opacity="0.8" />
            <ellipse cx="68" cy="56" rx="4" ry="2.5" fill="#F4A7B9" opacity="0.8" />
            {/* Stethoscope around neck */}
            <path d="M 36 78 C 36 88, 64 88, 64 78" fill="none" stroke="#0284C7" strokeWidth="3" />
            <circle cx="50" cy="88" r="4" fill="#94A3B8" stroke="#3E3024" strokeWidth="1.5" />
          </svg>
        )}
      </div>

      {/* 16-Bit RPG Companion Dialogue Window */}
      {comment && (
        <div className="w-full sm:w-auto flex-1 bg-[#0D1329] border-2 border-[#425592] p-3.5 sm:p-4 rounded-lg text-sm text-[#F8F3E6] shadow-[inset_0_0_0_1px_#080C1B,2px_2px_0_#05070F] leading-relaxed relative">
          <div className="font-editorial text-[#F7C352] text-xs sm:text-sm mb-1 flex items-center gap-1.5">
            <span className="rpg-cursor text-[#38D98A]">▶</span>
            <span>公會夥伴叮嚀：</span>
          </div>
          {comment}
        </div>
      )}
    </div>
  );
};
