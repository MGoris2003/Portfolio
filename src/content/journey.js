// Work and study in one timeline, newest first. `type` is 'work' or 'study'.
export const journey = [
    {
        id: 'glowi',
        type: 'work',
        current: true,
        period: 'Oct 2025 – Present',
        role: 'AI Developer',
        org: 'Glowi',
        points: [
            'Main developer of the multi-agent platform behind Glowi’s internal AI assistant, taken to production: 21,000+ messages in the last six months.',
            'Orchestrator agents delegate over A2A to specialised agents that query RAG pipelines on Azure AI Search and call multiple MCP servers.',
            'Designed and built a voice agent for inbound and outbound calls (support, applicant screening) that has called 3,000+ people.',
            'Built the Blazor web app and the .NET MAUI app on a C#/.NET backend.',
        ],
    },
    {
        id: 'beego',
        type: 'work',
        period: '2023 – 2025',
        role: 'IT Support (student job)',
        org: 'Beego',
        points: [
            'Helped people with IT problems at home and in the public library.',
            'Explaining technical fixes in plain language sharpened my communication and customer focus.',
        ],
    },
    {
        id: 'howest-ai',
        type: 'study',
        period: '2024 – 2025',
        role: 'Advanced Bachelor of Applied Computer Science – Artificial Intelligence',
        org: 'Howest, Bruges',
        href: 'https://www.howest.be/nl/opleidingen/bachelor/toegepaste-informatica/artificiele-intelligentie',
        points: [
            'One-year specialisation in machine learning, deep learning, NLP, computer vision and ethical AI.',
        ],
    },
    {
        id: 'printlane',
        type: 'work',
        period: 'Feb 2024 – Jun 2024',
        role: 'AI & Computer Vision Intern',
        org: 'Spectrum Group BV (Printlane)',
        points: [
            'Tested object-detection models, then segmentation models to refine the detections.',
            'Built a proof of concept connecting a Python model to a Node.js backend.',
        ],
    },
    {
        id: 'howest-se',
        type: 'study',
        period: '2021 – 2024',
        role: 'Bachelor of Applied Computer Science – Software Engineering',
        org: 'Howest, Bruges',
        href: 'https://www.howest.be/nl/opleidingen/bachelor/toegepaste-informatica/software-engineer',
        points: [
            'Software development, system architecture and databases, with agile project work and testing.',
        ],
    },
    {
        id: 'sint-maria',
        type: 'study',
        period: '2019 – 2021',
        role: 'Accountancy and IT',
        org: 'Sint Maria Geel',
        href: 'https://kogeka.be/studierichting/accountancy-en-it-boekhouden-informatica/',
        points: [
            'My first contact with programming, and where my love for IT started.',
        ],
    },
];
