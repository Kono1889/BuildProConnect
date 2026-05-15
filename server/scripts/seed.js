import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Property from '../models/Property.js';

dotenv.config();

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Property.deleteMany({});

    const salt = await bcrypt.genSalt(12);

    // Create admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@buildproconnect.com',
      password: await bcrypt.hash('Admin123', salt),
      role: 'admin',
      isEmailVerified: true,
      isActive: true,
    });

    // Create agents
    const agent1 = await User.create({
      name: 'Kwame Asante',
      email: 'kwame@buildproconnect.com',
      password: await bcrypt.hash('Agent123', salt),
      role: 'agent',
      phone: '+233 24 123 4567',
      company: 'Asante Realty',
      bio: 'Experienced real estate agent specializing in residential properties in Greater Accra.',
      location: 'Accra',
      isEmailVerified: true,
      isActive: true,
    });

    const agent2 = await User.create({
      name: 'Ama Mensah',
      email: 'ama@buildproconnect.com',
      password: await bcrypt.hash('Agent123', salt),
      role: 'agent',
      phone: '+233 20 987 6543',
      company: 'Mensah Properties',
      bio: 'Specialist in commercial and luxury real estate across Ghana.',
      location: 'Kumasi',
      isEmailVerified: true,
      isActive: true,
    });

    // Create client
    await User.create({
      name: 'Kofi Boateng',
      email: 'kofi@gmail.com',
      password: await bcrypt.hash('Client123', salt),
      role: 'client',
      phone: '+233 27 555 1234',
      isEmailVerified: true,
      isActive: true,
    });

    // Create sample properties
    const properties = [
      {
        title: '3 Bedroom Executive House at East Legon',
        description: 'A beautifully designed 3-bedroom executive house located in the prime area of East Legon. Features modern finishes, spacious living areas, and a well-manicured garden.',
        location: 'East Legon, Accra',
        city: 'Accra',
        region: 'Greater Accra',
        price: 450000,
        propertyType: 'house',
        status: 'available',
        listingType: 'sale',
        bedrooms: 3,
        bathrooms: 3,
        squareFeet: 2200,
        amenities: ['Swimming Pool', 'Garden', 'Garage', 'Security', '24/7 Water'],
        featured: true,
        isApproved: true,
        listedBy: agent1._id,
        images: [{ url: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800' }],
      },
      {
        title: 'Modern 2 Bedroom Apartment at Airport Residential',
        description: 'Stylish apartment with contemporary design in the heart of Airport Residential Area. Perfect for young professionals.',
        location: 'Airport Residential, Accra',
        city: 'Accra',
        region: 'Greater Accra',
        price: 1800,
        propertyType: 'apartment',
        status: 'available',
        listingType: 'rent',
        bedrooms: 2,
        bathrooms: 2,
        squareFeet: 1200,
        amenities: ['Gym', 'Parking', 'Elevator', 'Security'],
        featured: true,
        isApproved: true,
        listedBy: agent1._id,
        images: [{ url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800' }],
      },
      {
        title: 'Commercial Office Space at Osu',
        description: 'Prime commercial office space at the bustling Osu area. Ideal for businesses looking for visibility and accessibility.',
        location: 'Osu, Accra',
        city: 'Accra',
        region: 'Greater Accra',
        price: 5000,
        propertyType: 'office',
        status: 'available',
        listingType: 'rent',
        bedrooms: 0,
        bathrooms: 2,
        squareFeet: 3000,
        amenities: ['Parking', 'Conference Room', 'Internet', 'Air Conditioning'],
        featured: false,
        isApproved: true,
        listedBy: agent2._id,
        images: [{ url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800' }],
      },
      {
        title: 'Luxury Villa in Kumasi',
        description: 'An exquisite villa with panoramic views. This property features premium finishes and a private swimming pool.',
        location: 'Asokwa, Kumasi',
        city: 'Kumasi',
        region: 'Ashanti',
        price: 650000,
        propertyType: 'villa',
        status: 'available',
        listingType: 'sale',
        bedrooms: 5,
        bathrooms: 4,
        squareFeet: 4500,
        amenities: ['Swimming Pool', 'Garden', 'Home Theater', 'Staff Quarters', 'Garage'],
        featured: true,
        isApproved: true,
        listedBy: agent2._id,
        images: [{ url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800' }],
      },
      {
        title: 'Residential Land at Tema Community 25',
        description: 'A well-positioned residential plot in the developing area of Tema Community 25. Title deed available.',
        location: 'Community 25, Tema',
        city: 'Tema',
        region: 'Greater Accra',
        price: 85000,
        propertyType: 'land',
        status: 'available',
        listingType: 'sale',
        bedrooms: 0,
        bathrooms: 0,
        squareFeet: 5000,
        amenities: ['Road Access', 'Electricity', 'Water'],
        featured: false,
        isApproved: true,
        listedBy: agent1._id,
        images: [{ url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800' }],
      },
    ];

    await Property.insertMany(properties);

    console.log('Database seeded successfully!');
    console.log('---');
    console.log('Admin: admin@buildproconnect.com / Admin123');
    console.log('Agent: kwame@buildproconnect.com / Agent123');
    console.log('Agent: ama@buildproconnect.com / Agent123');
    console.log('Client: kofi@gmail.com / Client123');
    console.log('---');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDB();
