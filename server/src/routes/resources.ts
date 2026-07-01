import { Router, Request, Response } from 'express';
import { prisma } from '../db';
import { GoogleGenerativeAI } from '@google/generative-ai';

const router = Router();

// GET /api/resources
// Fetches all resources, with upvote counts and isUpvoted state.
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = req.query.userId as string | undefined;

    const resources = await prisma.resource.findMany({
      include: {
        author: true,
        upvotes: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const mapped = resources.map((r) => {
      const hasUpvoted = userId ? r.upvotes.some((u) => u.userId === userId) : false;
      return {
        id: r.id,
        title: r.title,
        description: r.description,
        category: r.category,
        author: r.isAnonymous ? 'Anonymous' : r.author.name,
        isAnonymous: r.isAnonymous,
        location: r.location || undefined,
        locationPin: r.locationPin || undefined,
        expiryDate: r.expiryDate || undefined,
        contactInfo: r.contactInfo || undefined,
        upvotes: r.upvotes.length,
        hasUpvoted,
        createdAt: r.createdAt.toISOString(),
        matchScore: Math.floor(Math.random() * 25) + 70, // Mock dynamic match score
        tags: [], // Optional tags array
      };
    });

    res.status(200).json(mapped);
  } catch (error) {
    console.error('Error fetching resources:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/resources
// Creates a new resource.
router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, description, category, authorId, isAnonymous, location, locationPin, contactInfo, expiryDate } = req.body;

    if (!title || !description || !category || !authorId) {
      res.status(400).json({ error: 'Title, description, category, and authorId are required.' });
      return;
    }

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: authorId },
    });

    if (!user) {
      res.status(404).json({ error: 'Author user profile not found.' });
      return;
    }

    const newResource = await prisma.resource.create({
      data: {
        title,
        description,
        category,
        isAnonymous: !!isAnonymous,
        location: location || null,
        locationPin: locationPin || null,
        contactInfo: contactInfo || null,
        expiryDate: expiryDate || null,
        authorId,
      },
      include: {
        author: true,
        upvotes: true,
      },
    });

    // Award user some karma for posting
    await prisma.user.update({
      where: { id: authorId },
      data: { karma: { increment: 5 } },
    });

    const response = {
      id: newResource.id,
      title: newResource.title,
      description: newResource.description,
      category: newResource.category,
      author: newResource.isAnonymous ? 'Anonymous' : newResource.author.name,
      isAnonymous: newResource.isAnonymous,
      location: newResource.location || undefined,
      locationPin: newResource.locationPin || undefined,
      expiryDate: newResource.expiryDate || undefined,
      contactInfo: newResource.contactInfo || undefined,
      upvotes: 0,
      hasUpvoted: false,
      createdAt: newResource.createdAt.toISOString(),
      matchScore: 90,
      tags: [],
    };

    res.status(201).json(response);
  } catch (error) {
    console.error('Error creating resource:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/resources/:id/upvote
// Toggles upvote state on a resource for a user.
router.post('/:id/upvote', async (req: Request, res: Response) => {
  try {
    const resourceId = req.params.id;
    const { userId } = req.body;

    if (!userId) {
      res.status(400).json({ error: 'userId is required to upvote.' });
      return;
    }

    // Check if upvote exists
    const existingUpvote = await prisma.upvote.findUnique({
      where: {
        userId_resourceId: {
          userId,
          resourceId,
        },
      },
    });

    let hasUpvoted = false;

    if (existingUpvote) {
      // Remove upvote (downvote)
      await prisma.upvote.delete({
        where: {
          userId_resourceId: {
            userId,
            resourceId,
          },
        },
      });
      hasUpvoted = false;
    } else {
      // Create upvote
      await prisma.upvote.create({
        data: {
          userId,
          resourceId,
        },
      });
      hasUpvoted = true;

      // Add a notification to the resource author if it's not self-upvote
      const resource = await prisma.resource.findUnique({
        where: { id: resourceId },
        include: { author: true },
      });

      if (resource && resource.authorId !== userId) {
        // Increment author karma
        await prisma.user.update({
          where: { id: resource.authorId },
          data: { karma: { increment: 2 } },
        });

        // Create notification record
        await prisma.notification.create({
          data: {
            userId: resource.authorId,
            title: '👍 New upvote received',
            message: `Someone upvoted your post "${resource.title.substring(0, 30)}..."`,
            type: 'upvote',
          },
        });
      }
    }

    // Get current total upvotes
    const upvotesCount = await prisma.upvote.count({
      where: { resourceId },
    });

    res.status(200).json({ upvotes: upvotesCount, hasUpvoted });
  } catch (error) {
    console.error('Error upvoting resource:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/resources/:id/insight
// Generates a personalized Gemini AI insight matching the user's profile to the resource.
router.post('/:id/insight', async (req: Request, res: Response) => {
  try {
    const resourceId = req.params.id;
    const { userId } = req.body;

    if (!userId) {
      res.status(400).json({ error: 'userId is required to generate insight.' });
      return;
    }

    // Fetch resource and user details
    const resource = await prisma.resource.findUnique({
      where: { id: resourceId },
    });

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!resource || !user) {
      res.status(404).json({ error: 'Resource or User not found.' });
      return;
    }

    // Initialize Gemini API client
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY') {
      res.status(200).json({
        insight: `[Demo Mode] This is a strong match for your ${user.branch.split(' (')[0]} course. (Configure a valid GEMINI_API_KEY in server/.env to enable live AI responses).`
      });
      return;
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `You are a helpful AI assistant for "ThaparConnect", a student platform at Thapar Institute of Engineering & Technology (TIET), Patiala.
Compare this campus resource with the student's academic profile:

STUDENT PROFILE:
- Name: ${user.name}
- Batch: ${user.year}
- Major/Branch: ${user.branch}

RESOURCE DETAILS:
- Category: ${resource.category}
- Title: "${resource.title}"
- Description: "${resource.description}"
- Location: ${resource.location || 'TIET Campus'}

INSTRUCTIONS:
In exactly 2 or 3 sentences, write a personalized, helpful explanation of why this resource is useful for ${user.name} or how it fits their major/batch. Keep the tone friendly, academic, and direct. Refer to them by their first name. Do not include any formatting, links, or bullet points. Just output the clean text.`;

    const result = await model.generateContent(prompt);
    const insightText = result.response.text().trim();

    res.status(200).json({ insight: insightText });
  } catch (error: any) {
    console.error('Error generating Gemini AI insight:', error);
    res.status(500).json({ error: 'Internal server error occurred while invoking Gemini API.' });
  }
});

export default router;
