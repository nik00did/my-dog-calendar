import { Children } from "react"
import { joinClassNames } from "@src/shared/utils"
import type { CarouselProps } from "./types.ts"
import styles from "./Carousel.module.css"

function Carousel({
    children,
    "aria-label": ariaLabel,
    className,
}: CarouselProps) {
    return (
        <div
            className={joinClassNames(styles.viewport, className)}
            role="region"
            aria-label={ariaLabel}
        >
            <div className={styles.track}>
                {Children.toArray(children).map((child, index) => (
                    <div key={index} className={styles.slide}>
                        {child}
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Carousel
