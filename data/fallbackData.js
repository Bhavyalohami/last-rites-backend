const fallbackSettings = {
    primary_color: '#1f3f3a',
    secondary_color: '#ede4d7',
    font_heading: 'Georgia',
    font_body: 'Inter'
};

const fallbackServices = [
    {
        id: 1,
        title: 'Complete Last Rites Coordination',
        description: 'End-to-end support for transport, documentation, venue coordination, priest arrangements, rituals, and family guidance.',
        price: '15000',
        category: 'Ritual care',
        duration: 'Same day',
        is_featured: 1,
        is_active: 1
    },
    {
        id: 2,
        title: 'Memorial Tribute Page',
        description: 'A dignified online remembrance page with life story, dates, photographs, service details, and condolence messages.',
        price: '5000',
        category: 'Memorials',
        duration: '24 hours',
        is_featured: 0,
        is_active: 1
    },
    {
        id: 3,
        title: 'Family Support and Documentation',
        description: 'Practical help with first steps, certificates, required documents, planning checklists, and ceremony scheduling.',
        price: '8000',
        category: 'Support',
        duration: '2-3 days',
        is_featured: 0,
        is_active: 1
    }
];

const fallbackObituaries = [
    {
        id: 1,
        name: 'Anjali Mehra',
        birth_date: '1948-03-12',
        death_date: '2026-04-18',
        description: 'Remembered for her warmth, devotion to family, and a life of quiet service. Her home was a place of welcome, prayer, and stories.',
        place_of_birth: 'New Delhi',
        place_of_death: 'New Delhi',
        funeral_date: '2026-05-08',
        funeral_venue: 'Green Park Cremation Ground',
        survived_by: 'Her children, grandchildren, relatives, and friends.',
        achievements: 'Teacher, mentor, and community volunteer.',
        is_published: 1,
        is_active: 1
    },
    {
        id: 2,
        name: 'Ramesh Kapoor',
        birth_date: '1942-09-05',
        death_date: '2026-04-22',
        description: 'A gentle father and trusted friend whose kindness, discipline, and humor shaped everyone around him.',
        place_of_birth: 'Jaipur',
        place_of_death: 'Gurugram',
        funeral_date: '2026-05-10',
        funeral_venue: 'Lodhi Road Crematorium',
        survived_by: 'His wife, two daughters, and extended family.',
        achievements: 'Civil engineer and lifelong supporter of education.',
        is_published: 1,
        is_active: 1
    },
    {
        id: 3,
        name: 'Meera Nair',
        birth_date: '1955-01-20',
        death_date: '2026-04-26',
        description: 'A life full of music, faith, and generosity. She brought calm to hard days and joy to ordinary ones.',
        place_of_birth: 'Kochi',
        place_of_death: 'Delhi',
        funeral_date: '2026-05-12',
        funeral_venue: 'St. Thomas Church Hall',
        survived_by: 'Her son, daughter-in-law, grandchildren, and friends.',
        achievements: 'Musician, choir leader, and mentor.',
        is_published: 1,
        is_active: 1
    }
];

const fallbackTestimonials = [
    {
        id: 1,
        name: 'Priya Sharma',
        relation: 'Daughter',
        rating: 5,
        message: 'The team helped us understand every step with patience. It made a very difficult day feel calmer.',
        is_featured: 1,
        is_active: 1
    },
    {
        id: 2,
        name: 'Amit Verma',
        relation: 'Son',
        rating: 5,
        message: 'They handled the arrangements respectfully and gave our family space to be together.',
        is_featured: 1,
        is_active: 1
    }
];

const fallbackFaqCategories = [
    { id: 1, name: 'Immediate Steps', description: 'What to do first after a loss.', icon: 'phone', display_order: 1, is_active: 1 },
    { id: 2, name: 'Ceremony Planning', description: 'Rituals, timing, venues, and coordination.', icon: 'flame', display_order: 2, is_active: 1 }
];

const fallbackFaqQuestions = [
    {
        id: 1,
        category_id: 1,
        question: 'What should I do immediately after a death?',
        answer: 'Call a coordinator or trusted family contact. Confirm documentation, transport, and ceremony timing before making large arrangements.',
        display_order: 1,
        is_active: 1
    },
    {
        id: 2,
        category_id: 1,
        question: 'Which documents are usually needed?',
        answer: 'Identity documents, hospital or police paperwork if applicable, death certificate copies, and any family-specific records.',
        display_order: 2,
        is_active: 1
    },
    {
        id: 3,
        category_id: 2,
        question: 'Can services be arranged around family traditions?',
        answer: 'Yes. The planning should follow the family tradition, faith requirements, timing, budget, and venue availability.',
        display_order: 1,
        is_active: 1
    }
];

const isDatabaseConnectionError = (error) => ['ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT', 'EHOSTUNREACH'].includes(error?.code);

module.exports = {
    fallbackSettings,
    fallbackServices,
    fallbackObituaries,
    fallbackTestimonials,
    fallbackFaqCategories,
    fallbackFaqQuestions,
    isDatabaseConnectionError
};
