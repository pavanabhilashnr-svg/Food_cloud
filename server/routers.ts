import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  getFoodListings,
  getFoodListingById,
  getUserFoodListings,
  createFoodListing,
  updateFoodListing,
  claimFoodListing,
  getUserNotifications,
  createNotification,
  getUserChatMessages,
  createChatMessage,
} from "./db";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Food Listings Router
  foodListings: router({
    list: publicProcedure
      .input(
        z.object({
          category: z.string().optional(),
          status: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        return getFoodListings(input);
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getFoodListingById(input.id);
      }),

    myListings: protectedProcedure.query(async ({ ctx }) => {
      return getUserFoodListings(ctx.user.id);
    }),

    create: protectedProcedure
      .input(
        z.object({
          title: z.string(),
          description: z.string().optional(),
          category: z.enum(["vegetables", "fruits", "bakery", "dairy", "meat", "prepared_meals", "pantry", "other"]),
          quantity: z.string(),
          pickupLocation: z.string(),
          latitude: z.number().optional(),
          longitude: z.number().optional(),
          expiryDate: z.date().optional(),
          pickupTimeStart: z.date().optional(),
          pickupTimeEnd: z.date().optional(),
          dietaryInfo: z.any().optional(),
          imageUrl: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return createFoodListing({
          userId: ctx.user.id,
          ...input,
        } as any);
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          status: z.enum(["available", "taken", "unavailable"]).optional(),
          quantity: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const listing = await getFoodListingById(input.id);
        if (listing?.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }
        const { id, ...updates } = input;
        return updateFoodListing(id, updates);
      }),

    claim: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return claimFoodListing(input.id, ctx.user.id);
      }),
  }),

  // Notifications Router
  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserNotifications(ctx.user.id);
    }),

    create: protectedProcedure
      .input(
        z.object({
          title: z.string(),
          content: z.string().optional(),
          type: z.enum(["new_listing", "item_claimed", "pickup_reminder", "system"]),
          relatedListingId: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return createNotification({
          userId: ctx.user.id,
          ...input,
        });
      }),
  }),

  // Chat Router
  chat: router({
    getHistory: protectedProcedure.query(async ({ ctx }) => {
      return getUserChatMessages(ctx.user.id);
    }),

    sendMessage: protectedProcedure
      .input(
        z.object({
          content: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Save user message
        await createChatMessage({
          userId: ctx.user.id,
          role: "user",
          content: input.content,
        });

        // Get AI response using Gemini
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content:
                "You are a helpful Food Rescue assistant. Help users find food donations, understand how the platform works, and answer questions about food rescue and sustainability. Keep responses concise and friendly.",
            },
            { role: "user", content: input.content },
          ],
        });

        const assistantContent = response.choices[0]?.message?.content;
        const assistantMessage = typeof assistantContent === "string" ? assistantContent : "I couldn't generate a response.";

        // Save assistant message
        await createChatMessage({
          userId: ctx.user.id,
          role: "assistant",
          content: assistantMessage,
        });

        return { userMessage: input.content, assistantMessage };
      }),
  }),
});

export type AppRouter = typeof appRouter;
