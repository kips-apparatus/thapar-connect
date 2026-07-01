import { Router, Request, Response } from 'express';
import { prisma } from '../db';

const router = Router();

// POST /api/auth/onboard
// Creates or logs in a user profile based on email, name, branch, and year.
router.post('/onboard', async (req: Request, res: Response) => {
  try {
    const { email, name, year, branch } = req.body;

    if (!email) {
      res.status(400).json({ error: 'Email address is required.' });
      return;
    }

    // Domain validation: must end with @thapar.edu
    if (!email.toLowerCase().endsWith('@thapar.edu')) {
      res.status(400).json({ error: 'Invalid email domain. Please use your official @thapar.edu email address.' });
      return;
    }

    // Check if user already exists by email
    let user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (user) {
      console.log(`Existing user logged in via email: ${email}`);
      res.status(200).json(user);
      return;
    }

    // If new user, details (name, year, branch) must be provided
    if (!name || !year || !branch) {
      res.status(400).json({ error: 'New profile details (name, year, branch) are required for signup.' });
      return;
    }

    // Create a new user profile
    user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        name,
        year,
        branch,
        karma: 0,
        streak: 1,
      },
    });
    console.log(`New user onboarded: ${name} (${email})`);

    res.status(200).json(user);
  } catch (error: any) {
    console.error('Error in /onboard:', error);
    res.status(500).json({ error: 'Internal server error occurred during onboarding.' });
  }
});

// GET /api/auth/profile/:id
// Fetches profile for a specific user.
router.get('/profile/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      res.status(404).json({ error: 'User profile not found.' });
      return;
    }

    res.status(200).json(user);
  } catch (error) {
    console.error('Error in /profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
