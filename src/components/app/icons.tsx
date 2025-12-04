import { Clock, CupSoda, ShoppingBasket } from "lucide-react";
import type { Product } from "@/lib/definitions";

export const KindIcon = ({ kind, className }: { kind: Product['kind'], className?: string }) => {
    switch (kind) {
        case 'time':
            return <Clock className={className} />;
        case 'snack':
            return <ShoppingBasket className={className} />;
        case 'drink':
            return <CupSoda className={className} />;
        default:
            return null;
    }
};
