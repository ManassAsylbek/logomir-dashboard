import type { ReactNode } from "react";

import { cn } from "@heroui/theme";

import { Dolphin } from "@/shared/ui/brand";

/*
 * The crew of the hero ship, drawn as vectors in the manner of the first hero
 * picture of the site: big heads turned three quarters, small features, soft
 * cheeks and hands that hold something. A girl with a sea shell, a ship's boy
 * at the helm, a little one in a raincoat with a paper boat, the speech
 * therapist with a letter card and the dolphin captain.
 *
 * Every figure has the coordinates of its own sketch (about 900 x 1100); the
 * ship scales it, places it and cuts it off at the rail.
 */

export interface FigureProps {
  /** Says something right now: the mouth and the things in the hands move. */
  talking?: boolean;
  /** Letter on the therapist's card. */
  letter?: string;
}

const PUPIL = "#071330";
const ACCENT = "#ff7552";

/** Gradients shared by all figures; rendered once per drawing. */
export function CrewDefs() {
  return (
    <>
      {(
        [
          ["peach", "#ffbd92", "#ffa678"],
          ["honey", "#ffc394", "#f9a86e"],
          ["tan", "#d98a5b", "#c26f43"],
          ["blond", "#ffc84a", "#f0a01f"],
          ["yellow", "#ffd630", "#ffb000"],
          ["red", "#ff6748", "#ea3a2c"],
          ["blue", "#3a94fd", "#1068dd"],
          ["teal", "#27c4b4", "#0f9d95"],
          ["paper", "#ffffff", "#e6f0ff"],
          ["wood", "#dc8c45", "#a8571e"],
          ["shell", "#ff9dbd", "#ff6f9b"],
          ["fin", "#79c0fd", "#3d95ec"],
        ] as const
      ).map(([id, from, to]) => (
        <linearGradient key={id} id={`crew-${id}`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      ))}
      {/* Hair of one colour from the crown to the tips, whatever part it is */}
      {(
        [
          ["ink", "#40386b", "#1b163c", 20, 600],
          ["plum", "#803853", "#4a1c34", 30, 480],
        ] as const
      ).map(([id, from, to, y1, y2]) => (
        <linearGradient
          key={id}
          gradientUnits="userSpaceOnUse"
          id={`crew-${id}`}
          x1="0"
          x2="0"
          y1={y1}
          y2={y2}
        >
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      ))}
      <radialGradient id="crew-blush">
        <stop offset="0" stopColor="#ff6b4f" stopOpacity=".5" />
        <stop offset="1" stopColor="#ff6b4f" stopOpacity="0" />
      </radialGradient>
      {(
        [
          ["body", -7],
          ["sleeve", 12],
        ] as const
      ).map(([id, turn]) => (
        <pattern
          key={id}
          height="58"
          id={`crew-stripes-${id}`}
          patternTransform={`rotate(${turn})`}
          patternUnits="userSpaceOnUse"
          width="58"
        >
          <rect fill="#fff" height="58" width="58" />
          <rect fill="#2f7df0" height="27" width="58" />
        </pattern>
      ))}
    </>
  );
}

/** A tall white eye with a dark pupil that looks aside. */
function Eye({
  at: [x, y],
  size: [rx, ry],
  pupil: [px, py, prx, pry],
  turn = 0,
  blink = 0,
}: {
  at: [number, number];
  size: [number, number];
  pupil: [number, number, number, number];
  turn?: number;
  /** Offsets the blinking, so the crew does not blink all at once. */
  blink?: number;
}) {
  return (
    <g className="ocean-blink" style={{ animationDelay: `${blink}s` }}>
      <ellipse
        cx={x}
        cy={y}
        fill="#fff"
        rx={rx}
        ry={ry}
        transform={`rotate(${turn} ${x} ${y})`}
      />
      <ellipse
        cx={px}
        cy={py}
        fill={PUPIL}
        rx={prx}
        ry={pry}
        transform={`rotate(${turn} ${px} ${py})`}
      />
      <circle
        cx={px - prx * 0.28}
        cy={py - pry * 0.42}
        fill="#fff"
        r={prx * 0.32}
      />
    </g>
  );
}

function Mouth({
  shape,
  teeth,
  tongue,
  talking,
}: {
  shape: string;
  teeth: string;
  tongue: string;
  talking?: boolean;
}) {
  return (
    <g className={cn(talking && "ocean-talk")}>
      <path d={shape} fill="#7d1230" />
      <path d={tongue} fill="#f5414e" />
      <path d={teeth} fill="#fff" />
    </g>
  );
}

/** Thin lines: lashes, fingers, strands. */
function Lines({
  d,
  color,
  width = 4,
  opacity,
}: {
  d: string;
  color: string;
  width?: number;
  opacity?: number;
}) {
  return (
    <path
      d={d}
      fill="none"
      opacity={opacity}
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={width}
    />
  );
}

/** Curls as a cloud of circles. */
function Curls({ dots, fill }: { dots: number[][]; fill: string }) {
  return (
    <g fill={fill}>
      {dots.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
      ))}
    </g>
  );
}

/** Toys and cards that move while their owner talks. */
function Prop({
  talking,
  children,
}: {
  talking?: boolean;
  children: ReactNode;
}) {
  return <g className={cn(talking && "ocean-toy")}>{children}</g>;
}

/** The girl has found a sea shell: "sh-sh-sh". */
export function Girl({ talking }: FigureProps) {
  return (
    <g>
      {/* Two buns and the hair behind the head */}
      <path
        d="M520 104C516 46 574 12 626 36C680 62 680 142 630 166C580 182 524 158 520 104Z"
        fill="#241d4a"
      />
      <Lines
        color="#5a4f8f"
        d="M552 74C574 48 612 46 634 70M566 118C582 92 610 88 630 104"
        width={8}
      />
      <path
        d="M196 156C172 84 232 20 304 34C376 48 400 122 360 176C322 220 216 216 196 156Z"
        fill="url(#crew-ink)"
      />
      <Lines
        color="#5f5496"
        d="M226 124C238 84 278 62 318 74M256 162C262 126 290 106 326 114"
        width={9}
      />
      <path
        d="M456 122C320 104 180 168 144 306C116 412 136 526 190 598C232 648 318 640 356 590L560 320C640 300 670 340 668 410C694 332 680 232 622 180C578 142 520 126 456 122Z"
        fill="url(#crew-ink)"
      />
      <path
        d="M236 300C196 380 196 500 236 604C286 640 330 624 356 590L440 420Z"
        fill="#15102f"
      />
      <Lines
        color="#564b8b"
        d="M178 350C166 410 172 476 194 528"
        opacity={0.7}
        width={8}
      />

      {/* Sailor blouse */}
      <path
        d="M292 588C208 624 116 760 92 884C84 960 84 1040 90 1100H540C520 980 508 850 508 762L502 694C470 662 440 640 405 632Z"
        fill="url(#crew-paper)"
      />
      <path
        d="M215 716C240 762 252 780 270 788C300 830 400 838 508 800C510 900 524 1000 540 1100H330C330 960 262 850 215 716Z"
        fill="#c5d8f6"
      />
      <path
        d="M312 520L296 584C296 642 350 668 390 658C404 650 408 626 410 604Z"
        fill="#e8854f"
      />
      <path
        d="M312 520L296 584C304 606 330 616 350 622L364 570Z"
        fill="#f79a63"
      />
      <path
        d="M405 626C440 636 484 666 504 700C492 726 470 742 446 750C436 712 420 668 392 652Z"
        fill="#1a66d4"
      />

      {/* Shell in both hands */}
      <path
        d="M385 822C410 846 450 850 500 842C560 834 604 832 640 836C652 824 648 806 634 800C600 790 560 790 544 796L392 788Z"
        fill="#ea8852"
      />
      <Prop talking={talking}>
        <g transform="rotate(9 688 792)">
          <path
            d="M650 824H726L742 868C716 878 660 878 634 868Z"
            fill="#e2477c"
          />
          <path
            d="M662 836C618 826 538 814 528 780Q495 724 553 700Q549 634 611 643Q638 583 688 622Q738 583 765 643Q827 634 823 700Q881 724 848 780C838 814 758 826 714 836Z"
            fill="url(#crew-shell)"
          />
          <path
            d="M688 826L535 760Q495 724 543 726ZM688 826L568 686Q549 634 588 660ZM688 826L630 638Q638 583 657 625ZM688 826L707 628Q738 583 734 629ZM688 826L779 658Q827 634 800 672ZM688 826L829 720Q881 724 838 742Z"
            fill="#ffc6d9"
            opacity=".75"
          />
          <Lines
            color="#e2477c"
            d="M666 826L553 700M676 826L611 643M688 826L688 622M700 826L765 643M710 826L823 700"
            width={8}
          />
        </g>
      </Prop>

      {/* The arm, the sleeve and the big collar */}
      <path
        d="M362 716C400 735 440 720 490 705C510 690 530 674 542 672C549 678 543 690 535 696C550 688 571 688 574 697C576 705 565 710 552 712C568 710 584 718 582 728C580 736 565 738 552 737C568 738 578 746 574 756C568 773 530 773 500 769C450 790 380 830 320 815C295 806 280 796 276 786Z"
        fill="url(#crew-honey)"
      />
      <path
        d="M276 786C304 806 360 812 402 794C448 774 490 763 542 770C524 773 508 770 500 769C450 790 380 830 320 815C295 806 280 796 276 786Z"
        fill="#ef9058"
      />
      <Lines
        color="#dd7a48"
        d="M530 716C540 712 548 711 556 712M530 737H556M530 754L558 758"
      />
      <path
        d="M254 642C304 640 356 680 374 722C344 748 302 774 268 798C236 780 210 744 200 716C208 680 226 652 254 642Z"
        fill="#fff"
      />
      <path
        d="M374 722C344 748 302 774 268 798L252 782C286 760 330 734 362 700Z"
        fill="#1a6be0"
      />
      <path
        d="M300 578C256 596 204 640 176 694C214 716 262 722 312 712C350 704 386 684 406 648C380 668 330 650 300 578Z"
        fill="url(#crew-blue)"
      />
      <Lines
        color="#fff"
        d="M196 686C234 702 272 704 310 696C342 688 368 674 386 658"
        width={7}
      />
      <path
        d="M414 676C392 652 360 664 362 690C364 716 396 716 416 694C440 716 472 712 470 686C468 660 436 652 414 676Z"
        fill="url(#crew-red)"
      />
      <path
        d="M410 692L388 744 414 732 424 694ZM420 692L452 738 426 736 408 696Z"
        fill="#d22f28"
      />
      <circle cx="416" cy="686" fill="#ff8d6e" r="13" />

      {/* Face */}
      <path
        d="M318 320C420 240 540 236 616 262C644 306 656 356 650 414C647 452 630 478 622 512C624 550 614 584 592 606C560 632 512 640 470 637C400 633 345 600 318 560C296 525 300 470 310 430Z"
        fill="url(#crew-honey)"
      />
      <path
        d="M318 392C420 396 540 372 640 330C650 360 654 390 650 414C646 380 636 362 622 350C560 390 420 420 316 452Z"
        fill="#f08f58"
        opacity=".75"
      />
      <circle cx="396" cy="520" fill="url(#crew-blush)" r="72" />
      <circle cx="586" cy="564" fill="url(#crew-blush)" r="34" />
      <Eye
        at={[470, 468]}
        blink={-2.6}
        pupil={[480, 476, 20, 30]}
        size={[31, 41]}
        turn={6}
      />
      <Eye
        at={[596, 486]}
        blink={-2.6}
        pupil={[603, 494, 17, 28]}
        size={[25, 38]}
        turn={8}
      />
      <Lines
        color={PUPIL}
        d="M439 456C444 420 488 414 501 448M439 440L427 434M446 428L437 419M573 470C580 444 610 442 620 466M619 462L629 454"
        width={6}
      />
      <path
        d="M450 408C462 392 492 388 514 398C519 405 515 411 508 411C490 406 470 410 457 418C450 420 446 414 450 408ZM580 414C594 402 616 404 626 418C626 426 620 428 614 424C604 418 596 418 588 422C580 424 576 420 580 414Z"
        fill="#241d4a"
      />
      <ellipse cx="552" cy="536" fill={ACCENT} rx="17" ry="10" />
      <Mouth
        shape="M462 540C486 560 520 566 552 562C546 594 522 612 498 610C474 606 460 576 462 540Z"
        talking={talking}
        teeth="M462 540C486 560 520 566 552 562C549 572 542 577 532 577C502 577 476 566 462 540Z"
        tongue="M474 588C488 576 516 580 528 596C518 606 508 610 498 610C488 608 480 600 474 588Z"
      />

      {/* Fringe, ribbons, ear */}
      <path
        d="M226 336C232 220 326 138 460 128C594 124 672 210 666 334C666 366 662 392 654 414C648 380 636 352 618 330C606 346 590 356 570 360C576 346 578 334 576 322C544 354 490 374 430 378C440 364 444 352 444 340C420 384 376 424 322 448C262 430 226 396 226 336Z"
        fill="url(#crew-ink)"
      />
      <path
        d="M444 340C420 384 376 424 322 448C290 438 262 422 246 398C320 400 392 372 444 340ZM576 322C544 354 490 374 430 378C436 370 440 362 442 354C490 350 540 336 576 322ZM618 330C606 346 590 356 570 360C573 352 576 344 576 336C592 336 606 334 618 330Z"
        fill="#130e2b"
      />
      <path
        d="M286 250C340 186 450 160 552 190C470 184 366 208 304 276C292 284 278 268 286 250Z"
        fill="#6a5fa6"
      />
      <path
        d="M572 198C598 208 616 226 628 248C612 236 594 224 572 214Z"
        fill="#6a5fa6"
      />
      <path
        d="M222 184C254 214 330 214 372 176C384 188 384 204 374 214C330 246 252 246 214 214C206 204 210 190 222 184ZM526 152C550 174 610 184 644 158C656 166 658 180 650 188C616 210 556 202 524 180C516 170 518 158 526 152Z"
        fill="url(#crew-red)"
      />
      <Lines
        color="#c22b26"
        d="M262 206L256 232M300 212V240M338 206L344 230M562 170L558 194M596 176L598 200M626 170L632 190"
        width={6}
      />
      <ellipse
        cx="282"
        cy="470"
        fill="url(#crew-honey)"
        rx="45"
        ry="57"
        transform="rotate(-6 282 470)"
      />
      <path
        d="M262 449C286 429 308 451 292 471C302 477 310 494 299 496C285 498 273 486 278 471C285 462 275 457 262 462Z"
        fill={ACCENT}
      />
      <circle cx="286" cy="532" fill="#ffc600" r="11" />
    </g>
  );
}

/** The ship's boy steers: "r-r-r", like the engine. */
export function Boy({ talking }: FigureProps) {
  return (
    <g>
      {/* Tails of the bandana */}
      <path
        d="M170 424C112 392 44 406 4 462C60 486 124 482 172 454Z"
        fill="#cf2f29"
      />
      <path
        d="M168 436C116 456 78 514 88 580C140 552 178 506 184 456Z"
        fill="url(#crew-red)"
      />
      {/* Hair at the nape */}
      <path
        d="M168 420C140 470 146 540 190 584C214 600 236 586 240 566L320 480L360 290L220 360Z"
        fill="#dd8e17"
      />

      {/* Striped shirt */}
      <path
        d="M375 640C420 615 480 612 490 612L600 590L650 545C740 560 800 640 830 710C866 800 872 920 866 1100H400C410 980 440 880 436 776C410 760 375 712 362 690C360 670 365 650 375 640Z"
        fill="url(#crew-stripes-body)"
      />
      <path
        d="M455 700C465 730 480 760 505 772L540 826C620 836 730 816 756 752C780 800 778 856 742 886C660 934 540 910 444 836L436 776C470 770 458 730 455 700Z"
        fill="#0b3b86"
        opacity=".2"
      />
      <path
        d="M482 600L598 575C600 632 560 657 520 652C495 647 485 625 482 600Z"
        fill="#fb8a5d"
      />
      <Lines
        color="url(#crew-blue)"
        d="M480 620C494 668 570 684 606 592"
        width={20}
      />

      {/* The helm */}
      <g
        className={cn(talking && "ocean-helm")}
        style={{ transformOrigin: "408px 944px" }}
      >
        <g transform="translate(408 944)">
          {[22, 67, 112, 157].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <path d="M0-140V140" stroke="#a8571e" strokeWidth="24" />
              <Lines color="#b8652a" d="M0-174V-212M0 174V212" width={38} />
              <Lines color="#f0a765" d="M-7-176V-208M-7 176V208" width={12} />
            </g>
          ))}
          <circle
            fill="none"
            r="144"
            stroke="url(#crew-wood)"
            strokeWidth="44"
          />
          <circle fill="none" r="125" stroke="#8a4415" strokeWidth="7" />
          <path
            d="M-146-54A156 156 0 0 1-54-146"
            fill="none"
            stroke="#ffc88a"
            strokeLinecap="round"
            strokeWidth="11"
          />
          <circle fill="url(#crew-yellow)" r="50" />
          <circle fill="#ec9600" r="20" />
        </g>
      </g>

      {/* Hands on the helm */}
      <path
        d="M372 703L442 768C420 790 400 797 350 800L336 806C330 836 306 862 280 862C250 846 238 804 250 784C268 762 300 765 310 760C330 740 350 725 372 703Z"
        fill="url(#crew-peach)"
      />
      <path
        d="M372 703L442 768C426 783 410 788 385 790C396 760 386 727 372 703Z"
        fill="#fb8a5d"
      />
      <path
        d="M362 676C356 664 364 646 378 638C408 640 446 680 462 730C464 752 458 768 446 778C410 764 372 716 362 676Z"
        fill="url(#crew-stripes-sleeve)"
      />
      <path
        d="M362 676C372 716 410 764 446 778L437 795C396 780 352 730 345 688Z"
        fill="url(#crew-blue)"
      />
      <path
        d="M640 712C680 698 742 710 751 730C752 780 720 811 690 816C640 823 590 846 556 844C524 842 500 824 494 802C492 790 510 749 560 750C600 748 620 730 640 712Z"
        fill="url(#crew-peach)"
      />
      <path
        d="M751 730C753 780 720 813 690 816C640 823 590 846 556 844L536 838C620 820 722 800 734 716C744 720 749 724 751 730Z"
        fill="#fb8a5d"
      />
      <Lines
        color="#e27a55"
        d="M266 820C269 800 289 794 304 804M284 830C289 814 304 808 318 812M512 812C517 799 532 789 547 784M532 830C540 814 554 804 568 801"
      />
      <path
        d="M676 552C722 560 766 610 772 650V716C750 698 680 688 636 704C620 672 630 600 676 552Z"
        fill="url(#crew-stripes-sleeve)"
      />
      <path
        d="M772 650C776 676 776 700 772 716C750 698 680 688 636 704C632 696 630 686 629 676C680 662 744 672 758 684C764 676 770 664 772 650Z"
        fill="url(#crew-blue)"
      />

      {/* Face */}
      <path
        d="M330 262C296 340 298 430 306 494L316 580C370 611 450 621 510 613C572 603 632 570 667 530C692 505 703 470 700 430C697 392 664 366 645 322C635 297 628 272 618 250L560 220C500 250 400 262 330 262Z"
        fill="url(#crew-peach)"
      />
      <path
        d="M300 372C390 306 510 268 624 266C628 280 632 292 638 304C540 296 410 330 298 420Z"
        fill="#fb8a5d"
        opacity=".7"
      />
      <circle cx="396" cy="524" fill="url(#crew-blush)" r="80" />
      <circle cx="648" cy="430" fill="url(#crew-blush)" r="56" />
      <Eye
        at={[420, 432]}
        blink={-1.2}
        pupil={[436, 436, 24, 35]}
        size={[36, 45]}
        turn={-14}
      />
      <Eye
        at={[590, 364]}
        blink={-1.2}
        pupil={[604, 370, 21, 35]}
        size={[29, 45]}
        turn={-14}
      />
      <Lines
        color={PUPIL}
        d="M384 424C388 390 422 374 448 398M561 352C562 320 592 308 611 332"
        width={5}
      />
      <path
        d="M352 384C356 358 380 338 402 342C407 350 400 356 392 357C376 362 366 374 360 386C356 391 350 389 352 384ZM546 296C558 280 586 280 600 298C582 294 566 296 552 302C544 304 542 301 546 296Z"
        fill="#c67a10"
      />
      <path
        d="M547 446C552 434 576 414 586 421C592 432 582 446 568 449C557 453 545 453 547 446Z"
        fill={ACCENT}
      />
      <g fill="#f3844f">
        <circle cx="452" cy="506" r="6" />
        <circle cx="430" cy="522" r="6" />
        <circle cx="426" cy="496" r="5.5" />
        <circle cx="640" cy="424" r="5.5" />
        <circle cx="656" cy="408" r="5" />
        <circle cx="660" cy="430" r="5" />
      </g>
      <Mouth
        shape="M478 500C514 512 562 502 588 474C594 518 570 568 532 572C500 570 474 538 478 500Z"
        talking={talking}
        teeth="M478 500C514 512 562 502 588 474C589 490 585 500 576 508C548 522 510 522 482 514Z"
        tongue="M486 546C506 528 548 526 566 544C556 562 544 571 530 572C510 570 494 560 486 546Z"
      />

      {/* Fringe under the bandana */}
      <path
        d="M258 372C300 330 400 268 616 240C628 256 634 276 636 298C622 284 604 276 584 274C590 284 591 292 588 302C566 286 536 282 506 290C512 300 512 308 508 318C480 306 450 312 420 328C424 336 423 344 418 352C392 346 364 358 344 380C344 420 332 462 308 494C278 462 262 418 258 372Z"
        fill="url(#crew-blond)"
      />
      <path
        d="M344 380C344 420 332 462 308 494C294 480 282 462 274 442C304 428 330 406 344 380ZM420 328C424 336 423 344 418 352C392 346 364 358 344 380C346 366 350 354 356 346C376 336 398 330 420 328ZM508 318C480 306 450 312 420 328C424 318 430 310 438 304C462 298 486 304 508 318Z"
        fill="#d98a15"
      />
      <Lines
        color="#ffe08a"
        d="M286 382C296 412 302 430 304 452M460 288C484 280 510 276 534 276"
        opacity={0.9}
        width={7}
      />

      {/* Bandana */}
      <path
        d="M158 446C92 330 150 146 300 84C430 32 576 62 618 168C632 206 634 238 626 268C520 250 400 274 306 326C246 360 200 402 158 446Z"
        fill="url(#crew-red)"
      />
      <path
        d="M158 446C146 426 138 404 134 384C190 326 262 280 344 250C436 220 540 210 632 226C632 242 630 256 626 268C520 250 400 274 306 326C246 360 200 402 158 446Z"
        fill="#cf2f29"
      />
      <path
        d="M214 214C250 150 320 108 396 102C330 128 272 172 238 232C226 246 206 234 214 214Z"
        fill="#ff9a80"
        opacity=".85"
      />
      <g fill="#fff">
        <circle cx="306" cy="210" r="17" />
        <circle cx="392" cy="158" r="17" />
        <circle cx="480" cy="112" r="16" />
        <circle cx="478" cy="190" r="16" />
        <circle cx="562" cy="156" r="16" />
        <circle cx="206" cy="288" r="15" />
      </g>
      <ellipse
        cx="160"
        cy="432"
        fill="#ff7a5c"
        rx="27"
        ry="34"
        transform="rotate(28 160 432)"
      />
      <path
        d="M312 500C270 488 215 500 210 550C212 590 260 610 300 606C314 604 320 595 318 582Z"
        fill="url(#crew-peach)"
      />
      <path
        d="M232 540C245 524 275 530 282 545C300 555 295 573 280 571C265 568 262 550 248 553C238 559 226 552 232 540Z"
        fill={ACCENT}
      />
    </g>
  );
}

/** The little one in a raincoat floats a paper boat: "l-l-l", "lodka". */
export function Kid({ talking }: FigureProps) {
  return (
    <g>
      {/* Curls at the nape */}
      <Curls
        dots={[
          [612, 440, 52],
          [634, 500, 46],
          [610, 556, 44],
          [562, 588, 38],
          [512, 588, 34],
          [570, 480, 90],
        ]}
        fill="#7c2c17"
      />
      <Curls
        dots={[
          [624, 470, 20],
          [612, 528, 18],
        ]}
        fill="#a5472a"
      />

      {/* Raincoat */}
      <path
        d="M336 612L352 612C370 640 430 640 448 618C510 626 560 690 572 770C586 860 596 980 596 1100H270C290 960 320 820 322 700Z"
        fill="url(#crew-yellow)"
      />
      <path
        d="M462 662L418 772L452 800C470 900 470 1000 462 1100H596C596 980 586 860 572 770Z"
        fill="#f09a00"
      />
      <path
        d="M360 556L446 566V622C424 641 372 642 348 632C362 612 362 590 360 556Z"
        fill="#a4552f"
      />
      <path
        d="M330 616C372 664 446 662 494 618C514 628 526 644 528 660C480 712 374 722 322 676C316 652 320 630 330 616Z"
        fill="#ffe463"
      />
      <path
        d="M528 660C480 712 374 722 322 676L322 692C376 738 486 728 534 676Z"
        fill="#e08c00"
      />

      {/* Paper boat, both hands on it */}
      <g
        className={cn("ocean-arm", talking && "ocean-arm-wave")}
        style={{ transformOrigin: "500px 820px" }}
      >
        <path d="M196 548L288 700 192 726 104 696Z" fill="#fff" />
        <path d="M196 548L288 700 192 726Z" fill="#c9ddfa" />
        <path d="M196 566V504L122 526 196 546Z" fill="url(#crew-red)" />
        <path
          d="M24 678L192 724 368 690 312 812C240 828 160 826 92 806Z"
          fill="url(#crew-paper)"
        />
        <path
          d="M192 724L368 690 312 812C272 821 232 824 192 822Z"
          fill="#b9d2f6"
        />
        <Lines
          color="#97b8e8"
          d="M192 726V820M24 678L192 724 368 690"
          opacity={0.8}
        />
        <path
          d="M30 716C50 700 86 708 88 724C94 734 90 744 84 750C88 762 80 776 66 780C46 784 26 770 22 754C18 738 22 724 30 716Z"
          fill="#c26f43"
        />
        <Lines color="#96482a" d="M44 732H78M42 754H74" />
        <path
          d="M356 742C400 768 440 780 480 778L538 770C540 832 510 862 470 863C420 861 380 846 340 826C320 829 305 816 306 805C299 795 300 785 310 780C302 770 305 755 318 750C330 737 346 734 356 742Z"
          fill="url(#crew-tan)"
        />
        <Lines
          color="#96482a"
          d="M312 780C324 776 336 777 346 781M310 805C322 799 334 800 344 804M320 752C332 750 342 753 350 758"
        />
        <path
          d="M392 748C420 762 450 768 476 764L566 760C574 836 532 884 474 882C432 880 402 868 376 856C392 826 396 786 392 748Z"
          fill="#ffc21a"
        />
        <path
          d="M376 856C402 868 432 880 474 882C532 884 574 836 566 760L548 762C544 826 508 854 466 854C432 852 408 844 384 834Z"
          fill="#e08c00"
        />
        <path
          d="M392 748C400 752 408 756 416 758C420 796 414 836 400 866L376 856C392 826 396 786 392 748Z"
          fill="#ffe463"
        />
      </g>
      <path
        d="M492 626C538 656 570 716 574 790C534 782 490 784 450 784C452 720 466 660 492 626Z"
        fill="#ffd12b"
      />
      <path
        d="M492 626C500 632 508 640 516 648C492 690 480 736 478 784H450C452 720 466 660 492 626Z"
        fill="#ffe463"
      />

      {/* Face */}
      <path
        d="M350 232C318 246 300 268 288 296C270 334 246 362 216 382C192 402 190 440 201 470C220 520 270 560 340 578C390 590 450 585 495 560L540 480C530 420 548 380 536 320C490 286 420 240 350 232Z"
        fill="url(#crew-tan)"
      />
      <path
        d="M300 270C370 262 470 306 540 372C540 400 536 420 532 440C480 366 380 306 290 296Z"
        fill="#a4552f"
        opacity=".6"
      />
      <circle cx="446" cy="488" fill="url(#crew-blush)" r="60" />
      <circle cx="232" cy="440" fill="url(#crew-blush)" r="34" />
      <Eye
        at={[276, 356]}
        blink={-3.7}
        pupil={[269, 359, 20, 31]}
        size={[26, 36]}
        turn={12}
      />
      <Eye
        at={[412, 414]}
        blink={-3.7}
        pupil={[402, 413, 22, 33]}
        size={[32, 40]}
        turn={12}
      />
      <Lines
        color={PUPIL}
        d="M379 398C384 366 428 364 443 396M252 342C258 318 286 314 299 330"
        width={6}
      />
      <path
        d="M292 294C304 282 322 280 328 290C326 298 312 296 302 300C294 304 286 302 292 294ZM420 330C446 326 468 346 466 370C460 374 456 368 452 360C444 348 432 344 422 342C414 340 414 332 420 330Z"
        fill="#6f2614"
      />
      <path
        d="M276 408C286 402 296 418 308 428C294 438 270 426 276 408Z"
        fill="#9c4526"
      />
      <Mouth
        shape="M262 446C292 472 332 482 364 476C358 512 336 534 312 534C280 530 260 484 262 446Z"
        talking={talking}
        teeth="M262 446C292 472 332 482 364 476C360 488 350 491 336 490C304 487 278 472 262 446Z"
        tongue="M286 516C306 500 338 502 350 512C340 528 326 535 312 534C300 532 292 526 286 516Z"
      />
      <Curls
        dots={[
          [500, 330, 27],
          [532, 366, 29],
          [540, 414, 28],
          [532, 462, 26],
          [448, 296, 22],
          [404, 276, 20],
        ]}
        fill="#8f371d"
      />
      <Curls
        dots={[
          [524, 362, 11],
          [534, 408, 11],
        ]}
        fill="#b9532f"
      />
      <path
        d="M506 520C530 503 570 498 586 519C593 549 580 580 550 589C525 593 500 574 488 560Z"
        fill="url(#crew-tan)"
      />
      <Lines
        color="#96482a"
        d="M521 551C535 524 562 523 568 538C558 550 545 545 540 561"
        width={8}
      />

      {/* The storm hat */}
      <path
        d="M286 236C262 134 336 34 456 34C586 36 668 138 648 288C642 330 630 366 614 392C540 306 410 238 286 236Z"
        fill="url(#crew-yellow)"
      />
      <path
        d="M648 288C642 330 630 366 614 392C590 364 560 338 528 316C568 230 556 110 482 36C604 46 666 146 648 288Z"
        fill="#f5a300"
      />
      <Lines color="#fff0a0" d="M330 176C338 124 374 88 420 78" width={17} />
      <Lines
        color="#e08c00"
        d="M470 36C440 100 420 170 414 246"
        opacity={0.6}
        width={6}
      />
      <path
        d="M224 214C216 244 238 266 272 264C350 258 440 292 510 346C570 392 606 446 640 500C668 530 716 508 708 456C690 372 620 300 540 252C450 200 344 174 262 188C242 192 230 200 224 214Z"
        fill="#ffcb22"
      />
      <path
        d="M224 214C216 244 238 266 272 264C350 258 440 292 510 346C570 392 606 446 640 500C668 530 716 508 708 456C704 484 676 490 656 466C616 410 570 358 508 316C430 264 340 232 262 238C240 240 226 232 224 214Z"
        fill="#e99400"
      />
    </g>
  );
}

/** The speech therapist shows today's letter to the crew. */
export function Teacher({ talking, letter }: FigureProps) {
  return (
    <g>
      {/* Bob behind the head */}
      <path
        d="M206 76C150 88 108 98 97 162C92 230 134 266 178 282L190 372C168 412 186 456 236 462L420 486C520 512 586 452 578 350C566 180 484 28 336 30C282 30 240 58 206 76Z"
        fill="url(#crew-plum)"
      />
      <path
        d="M196 380C184 420 200 456 236 462L352 474L352 400ZM402 300C398 380 410 440 420 486C486 502 540 482 562 436C500 436 450 380 446 292Z"
        fill="#32101f"
      />
      <Lines
        color="#a75877"
        d="M520 236C544 292 552 350 540 408"
        opacity={0.75}
        width={9}
      />

      {/* Blouse */}
      <path
        d="M318 540L343 480C365 525 432 520 450 462L472 640L540 1100H300L306 700Z"
        fill="#fff6ee"
      />
      <path
        d="M452 540C456 620 480 700 500 780L540 1100H470C480 860 446 640 452 540Z"
        fill="#f3d9cb"
      />
      <path
        d="M340 412C352 430 356 450 352 462C338 480 336 500 343 510C370 528 432 512 454 462C440 440 420 420 405 320Z"
        fill="url(#crew-peach)"
      />
      <path
        d="M340 412C380 392 400 350 404 312C412 372 386 432 352 464C356 440 350 425 340 412Z"
        fill="#fb8a5d"
      />
      <Lines color="#ffc600" d="M340 500C352 548 424 552 458 482" width={6} />
      <circle cx="398" cy="548" fill="#ffc600" r="14" />

      {/* Cardigan */}
      <path
        d="M357 458C310 475 275 500 262 548C246 640 238 800 236 1100H330C312 900 306 760 312 660C318 580 334 520 357 458Z"
        fill="url(#crew-teal)"
      />
      <path
        d="M357 458C334 520 318 580 312 660C306 760 312 900 330 1100H304C286 900 280 740 290 640C296 580 314 510 336 468Z"
        fill="#0b7f7a"
      />
      <path
        d="M440 429C496 424 548 446 574 502C598 560 610 620 612 690C616 800 612 1000 610 1100H524C520 960 512 860 496 760C470 680 450 590 452 540C455 500 455 460 440 429Z"
        fill="url(#crew-teal)"
      />
      <path
        d="M440 429C480 427 506 440 516 452C500 500 480 526 453 534C456 495 455 455 440 429Z"
        fill="#0b7f7a"
      />
      <path
        d="M515 590C540 650 556 740 560 840C562 940 560 1020 556 1100H524C520 960 512 860 500 780C520 730 522 660 515 590Z"
        fill="#0b7f7a"
      />
      <Lines
        color="#6fe3d6"
        d="M530 474C554 512 572 568 580 634"
        opacity={0.7}
        width={10}
      />

      {/* The raised arm with the letter card */}
      <g
        className={cn("ocean-arm", talking && "ocean-arm-wave")}
        style={{ transformOrigin: "290px 560px" }}
      >
        <g transform="translate(-28 250) rotate(-9)">
          <rect
            fill="url(#crew-paper)"
            height="262"
            rx="38"
            stroke="#ffc600"
            strokeWidth="15"
            width="216"
            x="-108"
            y="-131"
          />
          <text
            className="ocean-title"
            fill="#ff5436"
            fontSize="196"
            textAnchor="middle"
            y="70"
          >
            {letter}
          </text>
        </g>
        <path
          d="M92 484C60 470 40 440 30 414C10 412-14 402-22 386C-24 374-10 370 2 374C-14 364-26 350-20 340C-12 332 2 338 14 348C4 334 4 320 14 318C26 316 38 332 46 344C48 328 58 318 68 324C78 334 78 356 78 372C92 394 108 412 128 424Z"
          fill="url(#crew-peach)"
        />
        <Lines
          color="#e27a55"
          d="M2 374C14 378 24 382 32 388M14 348C24 354 34 362 42 370"
        />
        <path
          d="M352 470C312 468 284 484 250 486C200 480 152 452 118 412C92 424 70 456 64 486C110 556 190 610 268 624C312 604 344 540 352 470Z"
          fill="url(#crew-teal)"
        />
        <path
          d="M268 624C190 610 110 556 64 486C66 476 70 466 74 456C130 530 210 574 290 580C284 598 276 614 268 624Z"
          fill="#0b7f7a"
        />
        <path
          d="M118 412C92 424 70 456 64 486L84 510C90 474 110 446 140 434Z"
          fill="#5fdccf"
        />
      </g>

      {/* Face */}
      <path
        d="M184 118C150 175 150 225 175 285C174 322 176 354 200 382C230 416 290 432 340 412C382 390 402 350 404 310L424 236C340 230 260 190 184 118Z"
        fill="url(#crew-peach)"
      />
      <path
        d="M176 140C220 200 300 222 345 240C370 256 395 264 406 268C360 286 330 264 300 256C250 238 196 214 168 172Z"
        fill="#fb8a5d"
        opacity=".7"
      />
      <circle cx="338" cy="338" fill="url(#crew-blush)" r="52" />
      <circle cx="194" cy="350" fill="url(#crew-blush)" r="30" />
      <Eye
        at={[190, 288]}
        blink={-0.4}
        pupil={[186, 291, 12, 24]}
        size={[16, 29]}
        turn={-10}
      />
      <Eye
        at={[282, 272]}
        blink={-0.4}
        pupil={[276, 275, 15, 25]}
        size={[21, 31]}
        turn={-8}
      />
      <Lines
        color={PUPIL}
        d="M262 258C268 236 296 236 302 262M301 259L312 254M175 274C179 258 195 254 203 270"
        width={5}
      />
      <path
        d="M162 232C166 216 178 206 188 210C191 218 183 222 177 226C171 231 166 238 162 232ZM256 214C274 204 300 208 312 220C313 228 306 229 300 226C286 220 272 220 262 224C254 226 250 219 256 214Z"
        fill="#4c1d35"
      />
      <path
        d="M208 326C215 318 225 326 238 328C241 338 225 341 215 339C208 336 205 331 208 326Z"
        fill={ACCENT}
      />
      <Mouth
        shape="M226 362C254 364 284 354 302 332C316 348 314 376 300 394C284 404 260 400 246 388C236 380 230 372 226 362Z"
        talking={talking}
        teeth="M226 362C254 364 284 354 302 332C306 340 304 348 297 356C276 370 248 372 226 362Z"
        tongue="M268 390C274 376 294 370 306 378C304 386 302 390 299 395C290 401 278 402 268 390Z"
      />

      {/* Hair in front */}
      <path
        d="M186 116C150 170 150 235 178 283C132 262 91 230 97 160C107 96 150 88 206 80Z"
        fill="url(#crew-plum)"
      />
      <path
        d="M184 118C150 170 150 235 177 280C134 250 112 210 116 166C122 122 156 102 184 100Z"
        fill="#451830"
      />
      <path
        d="M172 98C240 56 320 22 404 68C462 106 510 186 520 270C500 262 478 256 456 256C440 236 420 238 404 266C370 250 350 240 340 234C280 218 220 184 180 130Z"
        fill="url(#crew-plum)"
      />
      <path
        d="M205 108C270 172 380 204 474 190C436 220 322 212 270 184C240 164 215 134 205 108Z"
        fill="#451830"
      />
      <path
        d="M196 92C250 54 330 60 380 98C320 84 250 84 206 106Z"
        fill="#ad5f80"
      />

      {/* Glasses, ear, earring */}
      <g fill="none" stroke="#ff5a3c" strokeWidth="10">
        <ellipse cx="284" cy="274" rx="43" ry="45" />
        <ellipse cx="186" cy="290" rx="27" ry="42" />
        <path
          d="M213 280C222 270 232 268 241 272M326 266L408 272"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M402 254C430 238 453 264 447 294C441 320 415 327 402 320Z"
        fill="url(#crew-peach)"
      />
      <path
        d="M408 290C404 269 420 258 431 266C429 280 420 282 421 297C413 302 408 297 408 290Z"
        fill={ACCENT}
      />
      <circle cx="424" cy="334" fill="#ffc600" r="10" />
    </g>
  );
}

/** The captain: the dolphin of the logo in a sunny scarf. */
export function Captain({ talking }: FigureProps) {
  return (
    <g>
      <g
        className={cn("ocean-arm", talking && "ocean-arm-wave")}
        style={{ transformOrigin: "880px 600px" }}
      >
        <path
          d="M800 590C880 580 960 540 1000 462C1022 420 1090 404 1112 436C1130 500 1040 660 860 740Z"
          fill="url(#crew-fin)"
        />
        <path
          d="M1112 436C1130 500 1040 660 860 740L850 710C980 640 1070 540 1112 436Z"
          fill="#2272d0"
        />
      </g>
      <Dolphin height="996" width="906" x="60" y="38" />
      {/* Scarf */}
      <path
        d="M420 704C350 676 268 700 214 752C276 776 366 776 432 744ZM430 724C376 768 340 830 336 896C396 876 446 812 468 756Z"
        fill="#f09a00"
      />
      <path
        d="M392 662C470 730 600 756 720 716C820 681 890 616 926 540C952 566 956 602 950 642C900 732 820 792 720 817C610 844 500 817 425 747C405 724 390 692 392 662Z"
        fill="url(#crew-yellow)"
      />
      <path
        d="M426 712C520 786 650 800 760 758"
        fill="none"
        opacity=".55"
        stroke="#d98200"
        strokeLinecap="round"
        strokeWidth="13"
      />
      <ellipse
        cx="430"
        cy="722"
        fill="#ffe463"
        rx="42"
        ry="36"
        transform="rotate(28 430 722)"
      />
    </g>
  );
}
