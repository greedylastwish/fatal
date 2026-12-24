/*
 * Fatal, a fork of Vencord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { useEffect, useRef, useState } from "@webpack/common";

/** Long lists start short and grow before you reach the end, so a page with a hundred previews opens as fast as one with twenty */
export function useMore(total: number, step: number, again: string) {
    const [shown, setShown] = useState(step), end = useRef<HTMLDivElement>(null);
    useEffect(() => setShown(step), [again]);
    useEffect(() => {
        if (shown >= total || !end.current) return;
        const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) setShown(n => n + 8); }, { rootMargin: "900px" });
        watch.observe(end.current);
        return () => watch.disconnect();
    }, [shown, total]);
    return [Math.min(shown, total), <div key="more" ref={end} aria-hidden="true" style={{ height: 1 }} />] as const;
}
