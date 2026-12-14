
export type AdminGalleryPhoto = {
    id: number;
    url: string | null;
    caption: string;
    category: string;
    isVisible: boolean;
    position: number;
};

export type AdminTestimonial = {
    id: number;
    name: string;
    descriptor: string | null;
    quote: string;
    isVisible: boolean;
    position: number;
};
