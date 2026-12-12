/** Photo of the admin gallery (`admin/gallery`), ordered by `position`. */
export type AdminGalleryPhoto = {
    id: number;
    url: string | null;
    caption: string;
    category: string;
    isVisible: boolean;
    position: number;
};

/** Testimonial of the admin gallery page, ordered by `position`. */
export type AdminTestimonial = {
    id: number;
    name: string;
    descriptor: string | null;
    quote: string;
    isVisible: boolean;
    position: number;
};
