import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import { shuffle } from 'lodash';
import { anthropic } from '@ai-sdk/anthropic';
import { generateObject, generateText } from 'ai';
import { z } from 'zod';

// Text generation (posts, captions, clips, slides, voice, prompts) runs on
// Claude through the Anthropic Messages API (AI SDK provider). The key is
// ANTHROPIC_API_KEY, read from the environment by the default provider.
//
// claude-opus-4-8 is the current Opus generation and, unlike 5.x, still
// supports the forced tool_choice that the AI SDK uses to return structured
// (schema-validated) objects - so every generateObject call below is safe.
// Switching to another Claude model later is a one-line change here.
const ASSISTANT_MODEL = 'claude-opus-4-8';
const claude = anthropic(ASSISTANT_MODEL);

// Image generation has no Claude equivalent, so it stays on OpenAI (the
// OPENAI_API_KEY environment variable). Only generateImage uses this client.
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'sk-proj-',
});

const PicturePrompt = z.object({
  prompt: z.string(),
});

const VoicePrompt = z.object({
  voice: z.string(),
});

const ClipsPrompt = z.object({
  clips: z.array(
    z.object({
      from: z.number().describe('Number of the first line of the clip'),
      to: z.number().describe('Number of the last line of the clip'),
      title: z.string().describe('Short title of the clip'),
      content: z
        .string()
        .describe('Social media post to publish the clip with, no hashtags'),
    })
  ),
});

@Injectable()
export class OpenaiService {
  // The model answers with line numbers and not times, so a clip can only
  // start and end where the transcript really has a boundary
  async pickClips(
    title: string,
    language: string,
    segments: { start: number; end: number; text: string }[],
    maxClips: number
  ) {
    const { object } = await generateObject({
      model: claude,
      schema: ClipsPrompt,
      // shorter than the activity: an attempt that was given up on must not
      // still be running, and storing clips, when its retry gets there
      maxRetries: 0,
      abortSignal: AbortSignal.timeout(8 * 60 * 1000),
      system: `You are an assistant that takes the transcript of a video and picks the parts that will work best as short vertical clips for social media.
Every line of the transcript is "number [start seconds - end seconds] text".
Pick up to ${maxClips} clips, best first. A clip is a range of consecutive lines that starts with a hook, makes one complete point and is understandable without the rest of the video.
The length of a clip is the end of its last line minus the start of its first line: it must be between 20 and 90 seconds, never longer, so check the numbers before answering.
Clips must not overlap. Write the title and the post in this language, whatever the language of these instructions: ${language}.`,
      prompt: `title: ${title}\n\n${segments
        .map(
          (p, index) =>
            `${index} [${p.start.toFixed(1)} - ${p.end.toFixed(1)}] ${p.text}`
        )
        .join('\n')}`,
    });

    return object.clips || [];
  }

  async generateImage(prompt: string, isVertical = false) {
    // gpt-image models always return base64 (b64_json) and do not accept the
    // `response_format` parameter, unlike the deprecated dall-e-3.
    const generate = (
      await openai.images.generate({
        prompt,
        model: 'gpt-image-2.6-sunburst',
        size: isVertical ? '1024x1536' : '1024x1024',
      })
    ).data[0];

    if (!generate?.b64_json) {
      throw new Error('Image generation returned no image data');
    }

    return generate.b64_json;
  }

  async generatePromptForPicture(prompt: string) {
    const { object } = await generateObject({
      model: claude,
      schema: PicturePrompt,
      system: `You are an assistant that take a description and style and generate a prompt that will be used later to generate images, make it a very long and descriptive explanation, and write a lot of things for the renderer like, if it${"'"}s realistic describe the camera`,
      prompt: `prompt: ${prompt}`,
    });

    return object.prompt || '';
  }

  async generateVoiceFromText(prompt: string) {
    const { object } = await generateObject({
      model: claude,
      schema: VoicePrompt,
      system: `You are an assistant that takes a social media post and convert it to a normal human voice, to be later added to a character, when a person talk they don\'t use "-", and sometimes they add pause with "..." to make it sounds more natural, make sure you use a lot of pauses and make it sound like a real person`,
      prompt: `prompt: ${prompt}`,
    });

    return object.voice || '';
  }

  async generatePosts(content: string) {
    const PostsArray = z.object({
      posts: z.array(z.object({ post: z.string() })),
    });

    // 5 variations of each prompt; Claude's default sampling gives the
    // variety, so each variation is its own request (like the original).
    const posts = await Promise.all(
      [
        'Generate a Twitter post from the content without emojis. Return a single post in the "posts" array.',
        'Generate a thread for social media without emojis. Return each part of the thread as an item in the "posts" array.',
      ].flatMap((instruction) =>
        [...new Array(5)].map(() =>
          generateObject({
            model: claude,
            schema: PostsArray,
            system: instruction,
            prompt: content!,
          })
            .then((r) => r.object.posts)
            .catch(() => [] as { post: string }[])
        )
      )
    );

    return shuffle(posts);
  }

  async extractWebsiteText(content: string) {
    const { text } = await generateText({
      model: claude,
      maxOutputTokens: 8000,
      system: 'You take a full website text, and extract only the article content',
      prompt: content,
    });

    return this.generatePosts(text!);
  }

  async separatePosts(content: string, len: number) {
    const SeparatePostsPrompt = z.object({
      posts: z.array(z.string()),
    });

    const SeparatePostPrompt = z.object({
      post: z.string().max(len),
    });

    const { object } = await generateObject({
      model: claude,
      schema: SeparatePostsPrompt,
      system: `You are an assistant that take a social media post and break it to a thread, each post must be minimum ${
        len - 10
      } and maximum ${len} characters, keeping the exact wording and break lines, however make sure you split posts based on context`,
      prompt: content,
    });

    const posts = object.posts || [];

    return {
      posts: await Promise.all(
        posts.map(async (post: string) => {
          if (post.length <= len) {
            return post;
          }

          let retries = 4;
          while (retries) {
            try {
              const { object: shorter } = await generateObject({
                model: claude,
                schema: SeparatePostPrompt,
                system: `You are an assistant that take a social media post and shrink it to be maximum ${len} characters, keeping the exact wording and break lines`,
                prompt: post,
              });

              return shorter.post || '';
            } catch (e) {
              retries--;
            }
          }

          return post;
        })
      ),
    };
  }

  async generateSlidesFromText(text: string) {
    const SlidesPrompt = z.object({
      slides: z
        .array(
          z.object({
            imagePrompt: z.string(),
            voiceText: z.string(),
          })
        )
        .min(3)
        .max(5)
        .describe('an array of slides'),
    });

    for (let i = 0; i < 3; i++) {
      try {
        const { object } = await generateObject({
          model: claude,
          schema: SlidesPrompt,
          system: `You are an assistant that takes a text and break it into slides, each slide should have an image prompt and voice text to be later used to generate a video and voice, image prompt should capture the essence of the slide and also have a back dark gradient on top, image prompt should not contain text in the picture, generate between 3-5 slides maximum`,
          prompt: text,
        });

        return object.slides || [];
      } catch (err) {
        console.log(err);
      }
    }

    return [];
  }
}
