// SPDX-License-Identifier: AGPL-3.0-or-later
import { z } from 'astro/zod';

export enum RatingType {
  THUMBS_UP = 'THUMBS_UP',
  THUMBS_DOWN = 'THUMBS_DOWN',
  HAPPY = 'HAPPY',
  NEUTRAL = 'NEUTRAL',
  BUGGY = 'BUGGY',
}

export enum Architecture {
  ALL = 'all',
  ARMHF = 'armhf',
  AMD64 = 'amd64',
  ARM64 = 'arm64',
}

export enum Channel {
  FOCAL = 'focal',
  XENIAL = 'xenial',
}

export enum AppType {
  APP = 'app',
  BOOKMARK = 'webapp',
  WEBAPP = 'webapp+',
};

export enum PackageType {
  CLICK = 'click',
  SNAP = 'snap',
  PACKAGEKIT = 'packagekit',
}

export const PACKAGE_TYPES = Object.values(PackageType) as PackageType[];

export enum AiUse {
  CONTAINS = 'contains',
  DOES_NOT_CONTAIN = 'does_not_contain',
  NOT_REPORTED = 'not_reported',
}

/** The AI use values that can be selected by anyone. */
export const AI_USE_VALUES = [AiUse.CONTAINS, AiUse.DOES_NOT_CONTAIN];

/** All valid AI use values, including the ones that are only available to admins. */
export const ALL_AI_USE_VALUES = [...AI_USE_VALUES, AiUse.NOT_REPORTED];

export const Channels = Object.values(Channel) as Channel[];
export const DEFAULT_CHANNEL = Channel.FOCAL;

export const AppRevisionSchema = z.object({
  version: z.string(),
  download_url: z.string().nullish(),
  channel: z.string(),
  architecture: z.enum(Architecture),
  revision: z.number(),
  downloads: z.number(),
  framework: z.string().nullish(),
});

export type AppRevisionData = z.infer<typeof AppRevisionSchema>;

export const AppSchema = z.object({
  id: z.string(),
  name: z.string(),
  tagline: z.string(),
  architectures: z.array(z.enum(Architecture)),
  category: z.string().nullish(),
  changelog: z.string(),
  version_changelogs: z.array(z.object({ version: z.string(), changelog: z.string() })),
  channels: z.array(z.string()),
  description: z.string(),
  downloads: z.array(z.object({
    version: z.string(),
    download_url: z.string().nullish(),
    channel: z.string(),
    architecture: z.enum(Architecture),
    revision: z.number(),
  })),
  icon: z.string(),
  banner: z.string().nullish(),
  keywords: z.array(z.string()),
  license: z.string(),
  nsfw: z.boolean(),
  published_date: z.coerce.date().nullish(),
  screenshots: z.array(z.string()),
  source: z.string(),
  support_url: z.string(),
  donate_url: z.string(),
  video_url: z.string(),
  translation_url: z.string(),
  types: z.array(z.string()),
  package_type: z.string(),
  updated_date: z.coerce.date().nullish(),
  languages: z.array(z.string()),
  revisions: z.array(AppRevisionSchema),
  totalDownloads: z.number(),
  latestDownloads: z.number(),
  version: z.string(),
  ratings: z.object({
    [RatingType.THUMBS_UP]: z.number(),
    [RatingType.THUMBS_DOWN]: z.number(),
    [RatingType.HAPPY]: z.number(),
    [RatingType.NEUTRAL]: z.number(),
    [RatingType.BUGGY]: z.number(),
  }),
  publisher: z.string().optional(),
  publisher_id: z.string().optional(),
  permissions: z.array(z.string()),
  read_paths: z.array(z.string()),
  write_paths: z.array(z.string()),
  ai_use: z.enum(AiUse).default(AiUse.NOT_REPORTED),
  content_rating: z.object({
    type: z.string().optional(),
    content_attributes: z.array(z.object({
      value: z.string(),
      id: z.string(),
    })).optional(),
  }).optional(),
});

export type AppData = z.infer<typeof AppSchema>;

export const PackageStatsSchema = z.object({
  categories: z.record(z.string(), z.number()),
  types: z.record(z.string(), z.number()),
  frameworks: z.record(z.string(), z.number()),
  architectures: z.record(z.string(), z.number()),
});

export type PackageStatsData = z.infer<typeof PackageStatsSchema>;

export const AppManageSchema = AppSchema.extend({
  published: z.boolean(),
  locked: z.boolean(),
  admin_message: z.string().default(''),
  admin_message_acknowledged: z.boolean().default(false),
  type_override: z.string(),
  review_exceptions: z.array(z.string()),
  maintainer: z.string().nullish(),
  published_date: z.coerce.date().or(z.literal('')).nullish(),
  updated_date: z.coerce.date().or(z.literal('')).nullish(),
});

export type AppManageData = z.infer<typeof AppManageSchema>;

export const ReviewSchema = z.object({
  author: z.string(),
  body: z.string(),
  version: z.string(),
  rating: z.enum(RatingType),
  date: z.coerce.date(),
  comment: z.string().nullish(),
});

export type ReviewData = z.infer<typeof ReviewSchema>;

export const ReviewsSchema = z.object({
  reviews: z.array(ReviewSchema),
});

export const SlimAppSchema = z.object({
  id: z.string(),
  name: z.string(),
  tagline: z.string(),
  icon: z.string(),
  nsfw: z.boolean(),
  types: z.array(z.string()),
  package_type: z.string(),
  ratings: z.object({
    [RatingType.THUMBS_UP]: z.number(),
    [RatingType.THUMBS_DOWN]: z.number(),
    [RatingType.HAPPY]: z.number(),
    [RatingType.NEUTRAL]: z.number(),
    [RatingType.BUGGY]: z.number(),
  }),
  published: z.boolean().optional(),
  publisher: z.string(),
  published_date: z.string().nullish(),
  totalDownloads: z.number().optional(),
  latestDownloads: z.number().optional(),
});

export type SlimAppData = z.infer<typeof SlimAppSchema>;

export const DiscoverAppSchema = z.object({
  id: z.string(),
  name: z.string(),
  tagline: z.string(),
  icon: z.string(),
  types: z.array(z.string()),
  package_type: z.string(),
  published_date: z.string().nullish(),
  ratings: z.object({
    [RatingType.THUMBS_UP]: z.number(),
    [RatingType.THUMBS_DOWN]: z.number(),
    [RatingType.HAPPY]: z.number(),
    [RatingType.NEUTRAL]: z.number(),
    [RatingType.BUGGY]: z.number(),
  }),
});

export type DiscoverAppData = z.infer<typeof DiscoverAppSchema>;

// Structural subset shared by SlimAppData (search) and DiscoverAppData (v5 discover),
// so AppList renders both without being coupled to either API shape.
export type AppListApp = {
  id: string;
  name: string;
  icon: string;
  ratings: AppData["ratings"];
  types: AppData["types"];
  package_type: AppData["package_type"];
  published_date?: string | null;
};

export const DiscoverSchema = z.object({
  highlights: z.array(z.object({
    id: z.string(),
    image: z.string(),
    description: z.string(),
    publisher: z.string(),
    app: DiscoverAppSchema,
  })),
  categories: z.array(z.object({
    name: z.string(),
    tagline: z.string(),
    referral: z.string(),
    apps: z.array(DiscoverAppSchema),
  })),
});

export type DiscoverData = z.infer<typeof DiscoverSchema>;

export const AppSearchSchema = z.object({
  count: z.number(),
  next: z.string().nullish(),
  previous: z.string().nullish(),
  packages: z.array(SlimAppSchema),
});

export const UserSchema = z.object({
  _id: z.string(),
  name: z.string().optional(),
  email: z.string().optional(),
  language: z.string().optional(),
  username: z.string(),
  role: z.string().optional(),
  website_url: z.string().optional(),
  github_profile_url: z.string().optional(),
  gitlab_profile_url: z.string().optional(),
  ubports_forum_username: z.string().optional(),
  donation_url: z.string().optional(),
  avatar: z.string().optional(),
  description: z.string().optional(),
  login_providers: z.array(z.string()).optional(),
});

export type UserData = z.infer<typeof UserSchema>;

export const UserListSchema = z.array(UserSchema);

export const NamespaceSchema = z.object({
  id: z.string(),
  namespace: z.string(),
  type: z.enum(['exact', 'wildcard']),
  owner_id: z.string(),
  owner: UserSchema.optional(),
});

export type NamespaceData = z.infer<typeof NamespaceSchema>;

export const NamespaceListSchema = z.array(NamespaceSchema);

// Admin Discover Schemas
export const AdminHighlightSchema = z.object({
  id: z.string().min(1, 'Highlight id cannot be empty'),
  description: z.string().min(1, 'Highlight description cannot be empty'),
});

export type AdminHighlightData = z.infer<typeof AdminHighlightSchema>;

export const AdminCategorySchema = z.object({
  name: z.string().min(1, 'Category name cannot be empty'),
  tagline: z.string().min(1, 'Category tagline cannot be empty'),
  referral: z.string().default(''),
  ids: z.array(z.string().min(1, 'Category ids cannot be empty')).min(1, 'Category must have at least one id'),
});

export type AdminCategoryData = z.infer<typeof AdminCategorySchema>;

export const AdminDiscoverDataSchema = z.object({
  highlights: z.array(AdminHighlightSchema).min(1, 'Must have at least one highlight'),
  categories: z.array(AdminCategorySchema).min(1, 'Must have at least one category'),
});

export type AdminDiscoverData = z.infer<typeof AdminDiscoverDataSchema>;
