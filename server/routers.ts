import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import {
  createChatSession,
  getUserChatSessions,
  getChatSession,
  updateChatSessionTitle,
  deleteChatSession,
  addMessage,
  getSessionMessages,
  deleteMessage,
  addFile,
  getUserFiles,
  getSessionFiles,
  deleteFile,
} from "./db";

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

  chat: router({
    // Create a new chat session
    createSession: protectedProcedure
      .input((val: any) => {
        if (typeof val !== "object" || typeof val.title !== "string") {
          throw new Error("Invalid input");
        }
        return val as { title: string };
      })
      .mutation(async ({ ctx, input }) => {
        const result = await createChatSession(ctx.user.id, input.title);
        return { success: true, sessionId: (result as any).insertId };
      }),

    // Get all chat sessions for user
    getSessions: protectedProcedure.query(async ({ ctx }) => {
      return await getUserChatSessions(ctx.user.id);
    }),

    // Get messages for a specific session
    getMessages: protectedProcedure
      .input((val: any) => {
        if (typeof val !== "object" || typeof val.sessionId !== "number") {
          throw new Error("Invalid input");
        }
        return val as { sessionId: number };
      })
      .query(async ({ ctx, input }) => {
        // Verify user owns this session
        const session = await getChatSession(input.sessionId, ctx.user.id);
        if (!session) {
          throw new Error("Session not found");
        }
        return await getSessionMessages(input.sessionId, ctx.user.id);
      }),

    // Send message and get streaming response from Ollama
    sendMessage: protectedProcedure
      .input((val: any) => {
        if (
          typeof val !== "object" ||
          typeof val.sessionId !== "number" ||
          typeof val.content !== "string"
        ) {
          throw new Error("Invalid input");
        }
        return val as { sessionId: number; content: string; model?: string };
      })
      .mutation(async ({ ctx, input }) => {
        // Verify user owns this session
        const session = await getChatSession(input.sessionId, ctx.user.id);
        if (!session) {
          throw new Error("Session not found");
        }

        // Save user message
        await addMessage(input.sessionId, ctx.user.id, "user", input.content);

        // Return session info for frontend to call FastAPI
        return {
          sessionId: input.sessionId,
          userId: ctx.user.id,
          model: input.model || "llama2",
        };
      }),

    // Save assistant message (called after streaming completes)
    saveAssistantMessage: protectedProcedure
      .input((val: any) => {
        if (
          typeof val !== "object" ||
          typeof val.sessionId !== "number" ||
          typeof val.content !== "string"
        ) {
          throw new Error("Invalid input");
        }
        return val as { sessionId: number; content: string };
      })
      .mutation(async ({ ctx, input }) => {
        // Verify user owns this session
        const session = await getChatSession(input.sessionId, ctx.user.id);
        if (!session) {
          throw new Error("Session not found");
        }

        await addMessage(input.sessionId, ctx.user.id, "assistant", input.content);
        return { success: true };
      }),

    // Update session title
    updateSessionTitle: protectedProcedure
      .input((val: any) => {
        if (
          typeof val !== "object" ||
          typeof val.sessionId !== "number" ||
          typeof val.title !== "string"
        ) {
          throw new Error("Invalid input");
        }
        return val as { sessionId: number; title: string };
      })
      .mutation(async ({ ctx, input }) => {
        await updateChatSessionTitle(input.sessionId, ctx.user.id, input.title);
        return { success: true };
      }),

    // Delete a chat session
    deleteSession: protectedProcedure
      .input((val: any) => {
        if (typeof val !== "object" || typeof val.sessionId !== "number") {
          throw new Error("Invalid input");
        }
        return val as { sessionId: number };
      })
      .mutation(async ({ ctx, input }) => {
        await deleteChatSession(input.sessionId, ctx.user.id);
        return { success: true };
      }),

    // Delete a message
    deleteMessage: protectedProcedure
      .input((val: any) => {
        if (typeof val !== "object" || typeof val.messageId !== "number") {
          throw new Error("Invalid input");
        }
        return val as { messageId: number };
      })
      .mutation(async ({ ctx, input }) => {
        await deleteMessage(input.messageId, ctx.user.id);
        return { success: true };
      }),
  }),

  files: router({
    // Upload file metadata
    addFile: protectedProcedure
      .input((val: any) => {
        if (typeof val !== "object" || typeof val.fileName !== "string") {
          throw new Error("Invalid input");
        }
        return val as {
          fileName: string;
          fileKey: string;
          fileUrl: string;
          mimeType: string;
          fileSize: number;
          sessionId?: number;
        };
      })
      .mutation(async ({ ctx, input }) => {
        const result = await addFile(
          ctx.user.id,
          input.fileName,
          input.fileKey,
          input.fileUrl,
          input.mimeType,
          input.fileSize,
          input.sessionId
        );
        return { success: true, fileId: (result as any).insertId };
      }),

    // Get user's files
    getUserFiles: protectedProcedure.query(async ({ ctx }) => {
      return await getUserFiles(ctx.user.id);
    }),

    // Get session files
    getSessionFiles: protectedProcedure
      .input((val: any) => {
        if (typeof val !== "object" || typeof val.sessionId !== "number") {
          throw new Error("Invalid input");
        }
        return val as { sessionId: number };
      })
      .query(async ({ ctx, input }) => {
        return await getSessionFiles(input.sessionId, ctx.user.id);
      }),

    // Delete file
    deleteFile: protectedProcedure
      .input((val: any) => {
        if (typeof val !== "object" || typeof val.fileId !== "number") {
          throw new Error("Invalid input");
        }
        return val as { fileId: number };
      })
      .mutation(async ({ ctx, input }) => {
        await deleteFile(input.fileId, ctx.user.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
