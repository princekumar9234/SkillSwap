require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Skill = require('../models/Skill');
const LearningRequest = require('../models/LearningRequest');
const LearningSession = require('../models/LearningSession');
const Review = require('../models/Review');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const Wishlist = require('../models/Wishlist');

const categoriesData = [
  { name: 'Programming', slug: 'programming', description: 'Python, Java, C++, DSA, and software fundamentals', icon: 'Code2' },
  { name: 'Web Development', slug: 'web-development', description: 'React, Node.js, Tailwind CSS, and full-stack builds', icon: 'Globe' },
  { name: 'Graphic Design', slug: 'graphic-design', description: 'UI/UX, Figma, branding, and visual identity', icon: 'Palette' },
  { name: 'Video Editing', slug: 'video-editing', description: 'Premiere Pro, DaVinci Resolve, and storytelling', icon: 'Video' },
  { name: 'Communication', slug: 'communication', description: 'Public speaking, pitching, and interview prep', icon: 'MessageSquare' },
  { name: 'Marketing', slug: 'marketing', description: 'Digital marketing, SEO, content strategy, and growth', icon: 'TrendingUp' },
  { name: 'Photography', slug: 'photography', description: 'Portrait, product photography, and Lightroom', icon: 'Camera' },
  { name: 'Data Science', slug: 'data-science', description: 'Machine learning, SQL, Pandas, and analytics', icon: 'BarChart3' },
];

const studentsData = [
  {
    fullName: 'Aarav Mehta',
    email: 'aarav.mehta@skillswap.dev',
    password: 'Password123!',
    college: 'National Institute of Technology',
    department: 'Computer Science',
    academicYear: '3rd Year',
    bio: 'Full-stack enthusiast who loves building open-source React tools and mentoring juniors in Python & DSA.',
    location: 'Bengaluru, India',
    skillsToLearn: ['Graphic Design', 'Public Speaking', 'UI/UX Design'],
    credits: 5,
    socialLinks: { github: 'https://github.com/aarav-demo', linkedin: 'https://linkedin.com/in/aarav-demo' },
  },
  {
    fullName: 'Maya Lin',
    email: 'maya.lin@skillswap.dev',
    password: 'Password123!',
    college: 'State Design University',
    department: 'Interaction Design',
    academicYear: '4th Year',
    bio: 'Product designer specializing in Figma design systems and visual storytelling. Looking to level up in React!',
    location: 'Austin, TX',
    skillsToLearn: ['React.js', 'Python', 'Tailwind CSS'],
    credits: 4,
    socialLinks: { portfolio: 'https://mayalin.design', linkedin: 'https://linkedin.com/in/mayalin-demo' },
  },
  {
    fullName: 'Liam OConnor',
    email: 'liam.oconnor@skillswap.dev',
    password: 'Password123!',
    college: 'Pacific Tech College',
    department: 'Data Analytics',
    academicYear: '2nd Year',
    bio: 'Data science student exploring machine learning pipelines, SQL optimization, and clean data visualization.',
    location: 'Seattle, WA',
    skillsToLearn: ['Video Editing', 'Communication', 'Node.js'],
    credits: 3,
    socialLinks: { github: 'https://github.com/liam-demo' },
  },
  {
    fullName: 'Priya Nair',
    email: 'priya.nair@skillswap.dev',
    password: 'Password123!',
    college: 'Metro Engineering Institute',
    department: 'Information Technology',
    academicYear: '3rd Year',
    bio: 'MERN stack builder and hackathon organizer. Always excited to swap backend tips for photography skills.',
    location: 'Pune, India',
    skillsToLearn: ['Photography', 'Marketing', 'Figma'],
    credits: 6,
    socialLinks: { github: 'https://github.com/priya-demo', linkedin: 'https://linkedin.com/in/priya-demo' },
  },
  {
    fullName: 'Daniel Kim',
    email: 'daniel.kim@skillswap.dev',
    password: 'Password123!',
    college: 'California Media Academy',
    department: 'Film & Digital Media',
    academicYear: '4th Year',
    bio: 'Filmmaker and colorist teaching DaVinci Resolve, YouTube pacing, and documentary photography.',
    location: 'Los Angeles, CA',
    skillsToLearn: ['Web Development', 'Python', 'SEO'],
    credits: 4,
    socialLinks: { portfolio: 'https://danielkim.media' },
  },
  {
    fullName: 'Sofia Rodriguez',
    email: 'sofia.rodriguez@skillswap.dev',
    password: 'Password123!',
    college: 'Northbridge Business School',
    department: 'Marketing & Strategy',
    academicYear: '3rd Year',
    bio: 'Growth marketer and campus debate captain. I help students craft sharp pitches and content campaigns.',
    location: 'Chicago, IL',
    skillsToLearn: ['Data Science', 'SQL', 'Graphic Design'],
    credits: 3,
    socialLinks: { linkedin: 'https://linkedin.com/in/sofia-demo' },
  },
  {
    fullName: 'Noah Patel',
    email: 'noah.patel@skillswap.dev',
    password: 'Password123!',
    college: 'Eastern Polytechnic',
    department: 'Software Engineering',
    academicYear: '2nd Year',
    bio: 'Competitive programmer learning cloud infrastructure and product design.',
    location: 'Toronto, Canada',
    skillsToLearn: ['UI/UX Design', 'Video Editing'],
    credits: 2,
    socialLinks: { github: 'https://github.com/noah-demo' },
  },
  {
    fullName: 'Elena Vance',
    email: 'elena.vance@skillswap.dev',
    password: 'Password123!',
    college: 'Summit Arts & Tech',
    department: 'Visual Communication',
    academicYear: '3rd Year',
    bio: 'Brand designer and portrait photographer helping student clubs build standout visual identities.',
    location: 'Boston, MA',
    skillsToLearn: ['JavaScript', 'React.js'],
    credits: 4,
    socialLinks: { portfolio: 'https://elenavance.studio' },
  },
  {
    fullName: 'Rohan Kulkarni',
    email: 'rohan.kulkarni@skillswap.dev',
    password: 'Password123!',
    college: 'National Institute of Technology',
    department: 'Artificial Intelligence',
    academicYear: '4th Year',
    bio: 'ML researcher passionate about NLP, PyTorch, and explaining complex math intuitively.',
    location: 'Hyderabad, India',
    skillsToLearn: ['Communication', 'Product Photography'],
    credits: 5,
    socialLinks: { github: 'https://github.com/rohan-demo' },
  },
  {
    fullName: 'Chloe Bennett',
    email: 'chloe.bennett@skillswap.dev',
    password: 'Password123!',
    college: 'Lakeside University',
    department: 'Communications',
    academicYear: '2nd Year',
    bio: 'Podcast producer and public speaking coach helping peers ace technical interviews and demos.',
    location: 'New York, NY',
    skillsToLearn: ['Web Development', 'Data Visualization'],
    credits: 3,
    socialLinks: { linkedin: 'https://linkedin.com/in/chloe-demo' },
  },
];

const skillsTemplate = [
  {
    ownerIdx: 0,
    name: 'Python for Problem Solving & Automation',
    category: 'Programming',
    description: 'Master Python syntax, clean functions, file automation, and algorithmic problem solving with live coding exercises.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availableDays: ['Monday', 'Wednesday', 'Saturday'],
    availableTime: '6:00 PM - 8:00 PM',
  },
  {
    ownerIdx: 0,
    name: 'Modern React & State Management',
    category: 'Web Development',
    description: 'Build fast, component-driven React apps with Hooks, React Router, and Tailwind CSS best practices.',
    experienceLevel: 'Intermediate',
    teachingMode: 'Both',
    availableDays: ['Tuesday', 'Thursday'],
    availableTime: '5:00 PM - 7:00 PM',
  },
  {
    ownerIdx: 1,
    name: 'Figma UI/UX Prototyping & Design Systems',
    category: 'Graphic Design',
    description: 'Learn auto-layout, reusable component libraries, typography hierarchy, and clickable prototypes in Figma.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availableDays: ['Monday', 'Thursday', 'Sunday'],
    availableTime: '4:00 PM - 6:00 PM',
  },
  {
    ownerIdx: 1,
    name: 'Brand Identity & Poster Design',
    category: 'Graphic Design',
    description: 'Create cohesive visual identities, color palettes, and event posters for clubs and student startups.',
    experienceLevel: 'Intermediate',
    teachingMode: 'Both',
    availableDays: ['Wednesday', 'Saturday'],
    availableTime: '2:00 PM - 4:00 PM',
  },
  {
    ownerIdx: 2,
    name: 'SQL & Exploratory Data Analysis with Pandas',
    category: 'Data Science',
    description: 'Turn messy CSV datasets into clear insights using SQL joins, window functions, and Python Pandas.',
    experienceLevel: 'Intermediate',
    teachingMode: 'Online',
    availableDays: ['Tuesday', 'Friday'],
    availableTime: '7:00 PM - 9:00 PM',
  },
  {
    ownerIdx: 2,
    name: 'Tableau & Data Storytelling Basics',
    category: 'Data Science',
    description: 'Design executive-ready dashboards and pick the right charts for hackathon pitches and research.',
    experienceLevel: 'Beginner',
    teachingMode: 'Online',
    availableDays: ['Saturday', 'Sunday'],
    availableTime: '11:00 AM - 1:00 PM',
  },
  {
    ownerIdx: 3,
    name: 'Node.js & Express REST API Architecture',
    category: 'Web Development',
    description: 'Design secure Express APIs with JWT auth, MongoDB/Mongoose schemas, and clean error handling.',
    experienceLevel: 'Advanced',
    teachingMode: 'Both',
    availableDays: ['Monday', 'Wednesday', 'Friday'],
    availableTime: '6:30 PM - 8:30 PM',
  },
  {
    ownerIdx: 3,
    name: 'Git, GitHub & Collaborative Workflows',
    category: 'Programming',
    description: 'Confidently handle branching, pull requests, merge conflicts, and clean commit histories in team projects.',
    experienceLevel: 'Intermediate',
    teachingMode: 'Online',
    availableDays: ['Tuesday', 'Saturday'],
    availableTime: '5:00 PM - 6:30 PM',
  },
  {
    ownerIdx: 4,
    name: 'DaVinci Resolve Color Grading & Cuts',
    category: 'Video Editing',
    description: 'Edit crisp reels, student short films, and project demo videos with smooth pacing and cinematic color.',
    experienceLevel: 'Advanced',
    teachingMode: 'Both',
    availableDays: ['Wednesday', 'Friday', 'Sunday'],
    availableTime: '3:00 PM - 5:30 PM',
  },
  {
    ownerIdx: 4,
    name: 'Premiere Pro Motion Titles & Sound Mix',
    category: 'Video Editing',
    description: 'Learn keyframe animation, clean audio ducking, and fast keyboard shortcuts for Premiere Pro.',
    experienceLevel: 'Intermediate',
    teachingMode: 'Online',
    availableDays: ['Tuesday', 'Thursday'],
    availableTime: '7:00 PM - 8:30 PM',
  },
  {
    ownerIdx: 5,
    name: 'Digital Marketing & SEO Foundations',
    category: 'Marketing',
    description: 'Grow student projects organically with keyword research, landing page copy, and analytics tracking.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availableDays: ['Monday', 'Thursday'],
    availableTime: '5:30 PM - 7:00 PM',
  },
  {
    ownerIdx: 5,
    name: 'Startup Pitching & Slide Storytelling',
    category: 'Communication',
    description: 'Structure compelling 3-minute hackathon and pitch-competition decks with confident delivery.',
    experienceLevel: 'Intermediate',
    teachingMode: 'Both',
    availableDays: ['Wednesday', 'Saturday'],
    availableTime: '4:00 PM - 6:00 PM',
  },
  {
    ownerIdx: 6,
    name: 'C++ Data Structures & Algorithms',
    category: 'Programming',
    description: 'Prepare for coding interviews with hands-on practice on trees, graphs, dynamic programming, and STL.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availableDays: ['Tuesday', 'Thursday', 'Sunday'],
    availableTime: '8:00 PM - 9:30 PM',
  },
  {
    ownerIdx: 6,
    name: 'Java Object-Oriented Programming',
    category: 'Programming',
    description: 'Build rock-solid OOP foundations with interfaces, collections, and clean Java project structure.',
    experienceLevel: 'Beginner',
    teachingMode: 'Online',
    availableDays: ['Monday', 'Friday'],
    availableTime: '6:00 PM - 7:30 PM',
  },
  {
    ownerIdx: 7,
    name: 'Portrait Photography & Natural Lighting',
    category: 'Photography',
    description: 'Master framing, aperture, and golden-hour lighting for memorable portraits on DSLR or smartphone.',
    experienceLevel: 'Advanced',
    teachingMode: 'Offline',
    availableDays: ['Saturday', 'Sunday'],
    availableTime: '9:00 AM - 11:30 AM',
  },
  {
    ownerIdx: 7,
    name: 'Adobe Lightroom Editing Workflow',
    category: 'Photography',
    description: 'Develop consistent color presets, fix exposure, and organize photo shoots quickly in Lightroom.',
    experienceLevel: 'Intermediate',
    teachingMode: 'Online',
    availableDays: ['Tuesday', 'Thursday'],
    availableTime: '5:00 PM - 6:30 PM',
  },
  {
    ownerIdx: 8,
    name: 'Machine Learning with Scikit-Learn',
    category: 'Data Science',
    description: 'Train, evaluate, and tune regression and classification models with real-world campus datasets.',
    experienceLevel: 'Advanced',
    teachingMode: 'Online',
    availableDays: ['Monday', 'Wednesday', 'Saturday'],
    availableTime: '7:30 PM - 9:00 PM',
  },
  {
    ownerIdx: 8,
    name: 'Intro to Deep Learning & PyTorch',
    category: 'Data Science',
    description: 'Understand tensors, autograd, and neural network training loops from scratch in PyTorch.',
    experienceLevel: 'Intermediate',
    teachingMode: 'Both',
    availableDays: ['Friday', 'Sunday'],
    availableTime: '4:00 PM - 6:00 PM',
  },
  {
    ownerIdx: 9,
    name: 'Public Speaking & Technical Demo Confidence',
    category: 'Communication',
    description: 'Overcome stage nerves, refine vocal pacing, and present technical demos clearly to non-technical audiences.',
    experienceLevel: 'Advanced',
    teachingMode: 'Both',
    availableDays: ['Tuesday', 'Thursday', 'Saturday'],
    availableTime: '3:30 PM - 5:00 PM',
  },
  {
    ownerIdx: 9,
    name: 'Social Media Content & Community Growth',
    category: 'Marketing',
    description: 'Plan content calendars, write engaging hooks, and grow student clubs across Instagram and LinkedIn.',
    experienceLevel: 'Beginner',
    teachingMode: 'Online',
    availableDays: ['Wednesday', 'Sunday'],
    availableTime: '6:00 PM - 7:30 PM',
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('Clearing existing SkillSwap collections...');

    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Skill.deleteMany({}),
      LearningRequest.deleteMany({}),
      LearningSession.deleteMany({}),
      Review.deleteMany({}),
      Message.deleteMany({}),
      Notification.deleteMany({}),
      Wishlist.deleteMany({}),
    ]);

    // 1. Categories
    await Category.insertMany(categoriesData);
    console.log(`Inserted ${categoriesData.length} skill categories.`);

    // 2. Admin account (created securely via seed script only)
    const adminUser = await User.create({
      fullName: 'SkillSwap Administrator',
      email: 'princesadipur92@gmail.com',
      password: 'princesadipur92',
      role: 'admin',
      status: 'active',
      college: 'SkillSwap HQ',
      department: 'Platform Operations',
      academicYear: 'Staff',
      bio: 'Platform moderator and community operations.',
      credits: 0,
    });
    console.log(`Created admin user: ${adminUser.email}`);

    // 3. Students (create sequentially so pre-save password hashing runs)
    const students = [];
    for (const s of studentsData) {
      const created = await User.create({ ...s, role: 'student', status: 'active' });
      students.push(created);
    }
    console.log(`Inserted ${students.length} sample students.`);

    // 4. Skills (20 skills)
    const skills = await Skill.insertMany(
      skillsTemplate.map((item) => ({
        user: students[item.ownerIdx]._id,
        name: item.name,
        category: item.category,
        description: item.description,
        experienceLevel: item.experienceLevel,
        teachingMode: item.teachingMode,
        availableDays: item.availableDays,
        availableTime: item.availableTime,
      }))
    );
    console.log(`Inserted ${skills.length} sample skills.`);

    // 5. Learning Requests (Completed, Accepted, Pending, Rejected)
    const req1 = await LearningRequest.create({
      sender: students[1]._id, // Maya wants Aarav's React
      receiver: students[0]._id,
      skill: skills[1]._id,
      offeredSkill: 'Figma UI/UX Prototyping & Design Systems',
      message: 'Hi Aarav! I would love to learn React hooks from you. Happy to help with Figma systems in return!',
      preferredDate: '2026-12-01',
      preferredTime: '5:30 PM',
      durationHours: 1,
      status: 'Completed',
      creditAwarded: true,
      completedAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
    });

    const req2 = await LearningRequest.create({
      sender: students[0]._id, // Aarav wants Maya's Figma
      receiver: students[1]._id,
      skill: skills[2]._id,
      offeredSkill: 'Python for Problem Solving & Automation',
      message: 'Hey Maya! Could you walk me through Figma auto-layout and component tokens?',
      preferredDate: '2026-12-04',
      preferredTime: '4:30 PM',
      durationHours: 1,
      status: 'Completed',
      creditAwarded: true,
      completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    });

    const req3 = await LearningRequest.create({
      sender: students[3]._id, // Priya wants Elena's Portrait Photography
      receiver: students[7]._id,
      skill: skills[14]._id,
      offeredSkill: 'Node.js & Express REST API Architecture',
      message: 'Hi Elena! I want to learn portrait framing before our college fest.',
      preferredDate: '2026-12-06',
      preferredTime: '10:00 AM',
      durationHours: 2,
      status: 'Completed',
      creditAwarded: true,
      completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    });

    const req4 = await LearningRequest.create({
      sender: students[2]._id, // Liam wants Daniel's DaVinci Resolve
      receiver: students[4]._id,
      skill: skills[8]._id,
      offeredSkill: 'SQL & Exploratory Data Analysis',
      message: 'Hey Daniel, would love a session on color grading demo videos in DaVinci Resolve.',
      preferredDate: '2026-12-15',
      preferredTime: '4:00 PM',
      durationHours: 1,
      status: 'Accepted',
    });

    const req5 = await LearningRequest.create({
      sender: students[5]._id, // Sofia wants Rohan's ML
      receiver: students[8]._id,
      skill: skills[16]._id,
      offeredSkill: 'Startup Pitching & Slide Storytelling',
      message: 'Hi Rohan! Looking to understand Scikit-Learn evaluation metrics for a marketing analytics project.',
      preferredDate: '2026-12-16',
      preferredTime: '7:30 PM',
      durationHours: 1,
      status: 'Accepted',
    });

    const req6 = await LearningRequest.create({
      sender: students[6]._id, // Noah wants Maya's Brand Identity
      receiver: students[1]._id,
      skill: skills[3]._id,
      offeredSkill: 'C++ Data Structures & Algorithms',
      message: 'Could you teach me poster layout fundamentals for our coding club?',
      preferredDate: '2026-12-18',
      preferredTime: '3:00 PM',
      durationHours: 1,
      status: 'Pending',
    });

    const req7 = await LearningRequest.create({
      sender: students[9]._id, // Chloe wants Priya's Node.js
      receiver: students[3]._id,
      skill: skills[6]._id,
      offeredSkill: 'Public Speaking & Technical Demo Confidence',
      message: 'Hi Priya, I am building my first backend API and would appreciate a walkthrough!',
      preferredDate: '2026-12-19',
      preferredTime: '7:00 PM',
      durationHours: 1,
      status: 'Pending',
    });

    console.log('Inserted sample learning requests.');

    // 6. Learning Sessions for accepted/completed requests
    await LearningSession.insertMany([
      {
        request: req1._id,
        teacher: students[0]._id,
        learner: students[1]._id,
        skill: skills[1]._id,
        scheduledDate: req1.preferredDate,
        scheduledTime: req1.preferredTime,
        durationHours: 1,
        creditsEarned: 1,
        status: 'Completed',
        completedAt: req1.completedAt,
      },
      {
        request: req2._id,
        teacher: students[1]._id,
        learner: students[0]._id,
        skill: skills[2]._id,
        scheduledDate: req2.preferredDate,
        scheduledTime: req2.preferredTime,
        durationHours: 1,
        creditsEarned: 1,
        status: 'Completed',
        completedAt: req2.completedAt,
      },
      {
        request: req3._id,
        teacher: students[7]._id,
        learner: students[3]._id,
        skill: skills[14]._id,
        scheduledDate: req3.preferredDate,
        scheduledTime: req3.preferredTime,
        durationHours: 2,
        creditsEarned: 2,
        status: 'Completed',
        completedAt: req3.completedAt,
      },
      {
        request: req4._id,
        teacher: students[4]._id,
        learner: students[2]._id,
        skill: skills[8]._id,
        scheduledDate: req4.preferredDate,
        scheduledTime: req4.preferredTime,
        durationHours: 1,
        creditsEarned: 0,
        status: 'Scheduled',
      },
    ]);

    // 7. Reviews for completed exchanges
    await Review.insertMany([
      {
        learningRequest: req1._id,
        reviewer: students[1]._id,
        reviewedStudent: students[0]._id,
        skill: skills[1]._id,
        rating: 5,
        comment: 'Aarav explained React state and custom hooks with crystal-clear examples. Best peer session I have had this semester!',
      },
      {
        learningRequest: req2._id,
        reviewer: students[0]._id,
        reviewedStudent: students[1]._id,
        skill: skills[2]._id,
        rating: 5,
        comment: 'Maya helped me rebuild my entire portfolio component library in Figma in under an hour. Super patient and structured.',
      },
      {
        learningRequest: req3._id,
        reviewer: students[3]._id,
        reviewedStudent: students[7]._id,
        skill: skills[14]._id,
        rating: 5,
        comment: 'Elena gave practical composition tips during our campus photo walk. My event shots improved immediately!',
      },
    ]);

    // Update student metrics accurately
    await User.findByIdAndUpdate(students[0]._id, { averageRating: 5.0, totalReviews: 1, completedExchanges: 2 });
    await User.findByIdAndUpdate(students[1]._id, { averageRating: 5.0, totalReviews: 1, completedExchanges: 2 });
    await User.findByIdAndUpdate(students[3]._id, { completedExchanges: 1 });
    await User.findByIdAndUpdate(students[7]._id, { averageRating: 5.0, totalReviews: 1, completedExchanges: 1 });

    // 8. Sample Messages between connected students (Aarav <-> Maya)
    await Message.insertMany([
      {
        sender: students[1]._id,
        receiver: students[0]._id,
        content: 'Hey Aarav! Ready for our React hooks walkthrough whenever you are.',
        isRead: true,
      },
      {
        sender: students[0]._id,
        receiver: students[1]._id,
        content: 'Awesome! I shared a starter repo link. Looking forward to swapping Figma tips right after!',
        isRead: true,
      },
      {
        sender: students[1]._id,
        receiver: students[0]._id,
        content: 'Just pushed the design tokens file too. Let me know if you want another session next week!',
        isRead: false,
      },
    ]);

    // 9. Sample Notifications
    await Notification.insertMany([
      {
        user: students[1]._id,
        actor: students[6]._id,
        type: 'new_request',
        title: 'New Learning Request',
        message: 'Noah Patel requested to learn Brand Identity & Poster Design.',
        link: '/dashboard/requests',
        relatedId: req6._id,
        isRead: false,
      },
      {
        user: students[3]._id,
        actor: students[9]._id,
        type: 'new_request',
        title: 'New Learning Request',
        message: 'Chloe Bennett requested to learn Node.js & Express REST API Architecture.',
        link: '/dashboard/requests',
        relatedId: req7._id,
        isRead: false,
      },
      {
        user: students[0]._id,
        actor: students[1]._id,
        type: 'new_review',
        title: 'New Review Received',
        message: 'Maya Lin rated your Modern React & State Management exchange 5/5 stars.',
        link: '/dashboard/reviews',
        isRead: false,
      },
    ]);

    // 10. Sample Wishlist items
    await Wishlist.insertMany([
      { user: students[0]._id, skill: skills[8]._id },
      { user: students[0]._id, skill: skills[14]._id },
      { user: students[1]._id, skill: skills[0]._id },
    ]);

    console.log('Seed completed successfully!');
    console.log('--- Local Development Demo Accounts ---');
    console.log('Student: aarav.mehta@skillswap.dev / Password123!');
    console.log('Student: maya.lin@skillswap.dev / Password123!');
    console.log('Admin:   princesadipur92@gmail.com / princesadipur92');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
