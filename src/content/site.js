// Shared facts used by several sections. Edit here, not in the sections.
export const person = {
    name: 'Mathias Goris',
    role: 'AI developer',
    email: 'mathias.goris@outlook.com',
    location: 'Geel, Belgium',
    availability: 'Available from Feb 2027 · Belgium',
    available: 'Available from Feb 2027',
    cv: `${import.meta.env.BASE_URL}cv/Mathias_Goris_CV.pdf`,
    cvFileName: 'Mathias_Goris_CV.pdf',
};

export const socials = [
    { id: 'github', label: 'GitHub', href: 'https://github.com/MGoris2003' },
    { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/mathias-goris/' },
    { id: 'codepen', label: 'CodePen', href: 'https://codepen.io/MathiasGoris2440' },
    { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/mathiasgoris/' },
];

export const navLinks = [
    { id: 'about', name: 'About', href: '#about' },
    { id: 'work', name: 'Work', href: '#work' },
    { id: 'journey', name: 'Journey', href: '#journey' },
    { id: 'contact', name: 'Contact', href: '#contact' },
];
