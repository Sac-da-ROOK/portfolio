import React from "react";

type Props = React.PropsWithChildren<{
    id?: string;
    className?: string;
    compactVerticalSpacing?: boolean;
    style?: React.CSSProperties;
    'aria-labelledby'?: string;
}>;

export default function Section({ id, children, className = "", compactVerticalSpacing = false, style, 'aria-labelledby': ariaLabelledBy }: Props) {
    const verticalSpacing = compactVerticalSpacing ? "py-3 sm:py-4 lg:py-6" : "py-10 sm:py-14 lg:py-20";

    return (
        <section
            id={id}
            className={`section-shell scroll-mt-28 px-4 ${verticalSpacing} sm:scroll-mt-32 sm:px-6 lg:scroll-mt-36 lg:px-8 ${className}`}
            style={style}
            aria-labelledby={ariaLabelledBy}
        >
            <div className="relative z-10 mx-auto max-w-6xl">
                {children}
            </div>
        </section>
    );
}
