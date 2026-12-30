'use client';

/*
 * Stateful in-memory frontend mock API.
 * Disconnected from the backend so every screen and button works offline
 * with realistic sample data and live mutations.
 */

const nowIso = (offsetMinutes = 0) =>
  new Date(Date.now() + offsetMinutes * 60 * 1000).toISOString();

let idSeq = 100;
const nextId = prefix => `${prefix}_${Date.now().toString(36)}_${++idSeq}`;

const state = {
  user: {
    _id: 'demo_user_1',
    id: 'demo_user_1',
    name: 'Alex Rivera',
    email: 'creator@creatorops.dev',
    role: 'content_creator',
    roles: ['content_creator', 'admin'],
    workspaceId: 'ws_personal_1',
    averageRating: 4.9,
    totalReviews: 12,
    profile: {
      bio: 'Short-form filmmaker & tech storyteller.',
      location: 'Los Angeles, CA',
      avatarUrl: '',
      socialLinks: ['https://youtube.com/@alexrivera', 'https://instagram.com/alexrivera']
    }
  },
  users: [
    {
      _id: 'demo_user_1',
      name: 'Alex Rivera',
      email: 'creator@creatorops.dev',
      role: 'content_creator',
      roles: ['content_creator', 'admin']
    },
    {
      _id: 'demo_user_2',
      name: 'Maya Chen',
      email: 'maya@creatorops.dev',
      role: 'content_creator',
      roles: ['content_creator']
    },
    {
      _id: 'demo_user_3',
      name: 'Jordan Lee',
      email: 'brand@creatorops.dev',
      role: 'brand_rep',
      roles: ['brand_rep']
    }
  ],
  brandProfile: {
    _id: 'bp_1',
    brandName: 'Studio Nova',
    description: 'Minimalist filmmaking gear and creator essentials.',
    industry: 'Consumer Tech & Film',
    website: 'https://studionova.example',
    logoUrl: '',
    tone: 'calm, direct, visual',
    targetAudience: 'independent creators and video editors',
    ctaStyle: 'short and natural',
    bannedWords: ['guaranteed', 'hack'],
    preferredPlatforms: ['youtube', 'instagram', 'tiktok', 'x']
  },
  campaigns: [
    {
      _id: 'camp_1',
      name: 'Spring Gear Launch',
      title: 'Spring Gear Launch',
      goal: 'Launch the new pocket LED light across short-form video.',
      status: 'active',
      platforms: ['youtube', 'instagram', 'tiktok'],
      createdAt: nowIso(-4320)
    },
    {
      _id: 'camp_2',
      name: 'Behind the Edit Series',
      title: 'Behind the Edit Series',
      goal: 'Weekly 45-second color grading and pacing breakdowns.',
      status: 'active',
      platforms: ['youtube_shorts', 'instagram', 'x'],
      createdAt: nowIso(-10080)
    },
    {
      _id: 'camp_3',
      name: 'Creator Desk Tour',
      title: 'Creator Desk Tour',
      goal: 'Full studio walkthrough and gear breakdown.',
      status: 'draft',
      platforms: ['youtube', 'linkedin'],
      createdAt: nowIso(-1440)
    }
  ],
  contentItems: [
    {
      _id: 'item_1',
      campaignId: 'camp_1',
      title: '60s Pocket Light Demo',
      body: 'Show three lighting setups in a tiny bedroom using one pocket LED.',
      status: 'in_review',
      platforms: ['instagram', 'tiktok', 'youtube_shorts'],
      currentVersion: 2,
      isBlocked: false,
      createdAt: nowIso(-720)
    },
    {
      _id: 'item_2',
      campaignId: 'camp_1',
      title: 'Unboxing & First Impressions',
      body: 'Clean overhead shots with natural room audio.',
      status: 'approved',
      platforms: ['youtube', 'instagram'],
      currentVersion: 1,
      isBlocked: false,
      createdAt: nowIso(-1440)
    },
    {
      _id: 'item_3',
      campaignId: 'camp_2',
      title: 'Color Grading in 30 Seconds',
      body: 'Before/after split screen on raw log footage.',
      status: 'draft',
      platforms: ['youtube_shorts', 'x'],
      currentVersion: 1,
      isBlocked: false,
      createdAt: nowIso(-300)
    }
  ],
  variants: [
    {
      _id: 'var_1',
      contentItemId: 'item_1',
      platform: 'instagram',
      hook: 'One pocket light changed my entire desk setup.',
      caption: 'One pocket light changed my entire desk setup. Swipe for all 3 angles.',
      cta: 'Save this for your next shoot.',
      hashtags: ['#filmmaking', '#lighting', '#creatorgear'],
      status: 'in_review',
      brandScore: 92,
      readinessScore: 95,
      aiProvider: 'demo'
    },
    {
      _id: 'var_2',
      contentItemId: 'item_1',
      platform: 'tiktok',
      hook: 'Stop buying giant softboxes for a small room.',
      caption: 'Stop buying giant softboxes for a small room. Here is my 30-second setup.',
      cta: 'Comment LIGHT for the gear list.',
      hashtags: ['#videotips', '#creators'],
      status: 'approved',
      brandScore: 89,
      readinessScore: 91,
      aiProvider: 'demo'
    }
  ],
  approvals: [
    {
      _id: 'app_req_1',
      targetType: 'PlatformVariant',
      targetTitle: '60s Pocket Light Demo (Instagram)',
      status: 'pending',
      platform: 'instagram',
      contentItemId: { _id: 'item_1', title: '60s Pocket Light Demo' },
      variantId: {
        _id: 'var_1',
        platform: 'instagram',
        caption: 'One pocket light changed my entire desk setup. Swipe for all 3 angles.',
        hook: 'One pocket light changed my entire desk setup.'
      },
      requestedBy: { _id: 'demo_user_2', name: 'Maya Chen' },
      createdAt: nowIso(-90)
    }
  ],
  deliverables: [
    {
      _id: 'deliv_1',
      title: 'Rough Cut v2 — Pocket Light',
      type: 'media_set',
      status: 'submitted',
      revision: 2,
      projectId: { _id: 'camp_1', name: 'Spring Gear Launch' },
      submittedBy: { _id: 'demo_user_2', name: 'Maya Chen' },
      createdAt: nowIso(-120)
    }
  ],
  handoffs: [
    {
      _id: 'handoff_1',
      status: 'sent',
      note: 'Color pass is done — ready for final caption and scheduling.',
      deliverableId: { _id: 'deliv_1', title: 'Rough Cut v2 — Pocket Light' },
      fromUserId: { _id: 'demo_user_2', name: 'Maya Chen' },
      projectId: { _id: 'camp_1', name: 'Spring Gear Launch' },
      createdAt: nowIso(-60)
    }
  ],
  projectMessages: {
    camp_1: [
      {
        _id: 'msg_1',
        senderId: { _id: 'demo_user_2', name: 'Maya Chen' },
        text: 'Uploaded the 9:16 export for the Spring Gear Launch.',
        createdAt: nowIso(-180)
      }
    ]
  },
  scripts: [
    {
      _id: 'script_1',
      title: '45s Pocket Light Hook & Cut',
      platform: 'instagram',
      scriptType: 'reel script',
      aiProvider: 'demo',
      updatedAt: nowIso(-45),
      createdAt: nowIso(-120),
      messages: [
        { role: 'user', content: 'Write a 45-second reel script showcasing a pocket LED light in a small room.' },
        {
          role: 'assistant',
          content:
            'Hook: "You do not need a studio to get cinema lighting."\n\nScene 1: Turn off ceiling lamp — show flat harsh light.\nScene 2: Clip pocket LED at 45 degrees, 3200K warm key.\nScene 3: Final A-roll comparison.\nCTA: "Save this lighting angle for your next shoot."'
        }
      ],
      finalScript: {
        title: '45s Pocket Light Hook & Cut',
        hook: 'You do not need a studio to get cinema lighting.',
        cta: 'Save this lighting angle for your next shoot.',
        estimatedDuration: '45 seconds',
        scenes: [
          { sceneNumber: 1, label: 'Problem', description: 'Turn off harsh overhead room lamp.' },
          { sceneNumber: 2, label: 'Setup', description: 'Mount pocket LED at 45° key angle.' },
          { sceneNumber: 3, label: 'Reveal', description: 'Side-by-side before and after shot.' }
        ],
        voiceover:
          'You do not need a studio to get cinema lighting. Kill the overhead light, angle one warm pocket LED at 45 degrees, and watch the frame come alive. Save this angle for your next shoot.'
      }
    }
  ],
  connections: [
    {
      _id: 'conn_yt',
      platform: 'youtube',
      accountName: 'Alex Rivera',
      accountHandle: '@alexrivera',
      status: 'connected',
      lastHealthCheckAt: nowIso(-30),
      capabilities: { publish: true, schedule: true, analytics: true, comments: true, replies: true, upload: true, delete: true },
      audience: { followers: 48200, subscribers: 48200, lifetimeViews: 1240000 }
    },
    {
      _id: 'conn_ig',
      platform: 'instagram',
      accountName: 'Alex Rivera',
      accountHandle: '@alexrivera.film',
      status: 'connected',
      lastHealthCheckAt: nowIso(-30),
      capabilities: { publish: true, schedule: true, analytics: true, comments: true, replies: true, upload: true, delete: false },
      audience: { followers: 31500, lifetimeViews: 680000 }
    },
    {
      _id: 'conn_tt',
      platform: 'tiktok',
      accountName: 'Alex Rivera',
      accountHandle: '@alexrivera',
      status: 'connected',
      lastHealthCheckAt: nowIso(-30),
      capabilities: { publish: true, schedule: true, analytics: true, comments: false, replies: false, upload: true, delete: false },
      audience: { followers: 64900, lifetimeViews: 2150000 }
    },
    {
      _id: 'conn_x',
      platform: 'x',
      accountName: 'Alex Rivera',
      accountHandle: '@alexrivera',
      status: 'connected',
      lastHealthCheckAt: nowIso(-30),
      capabilities: { publish: true, schedule: true, analytics: true, comments: true, replies: true, upload: true, delete: true },
      audience: { followers: 12400, lifetimeViews: 310000 }
    }
  ],
  mediaAssets: [
    {
      _id: 'media_1',
      originalName: 'pocket-light-reel-cut.mp4',
      mimeType: 'video/mp4',
      mediaType: 'video',
      size: 18450000,
      width: 1080,
      height: 1920,
      durationSeconds: 42,
      status: 'ready',
      isStored: true,
      storageIntent: 'library',
      createdAt: nowIso(-600)
    },
    {
      _id: 'media_2',
      originalName: 'desk-setup-hero.jpg',
      mimeType: 'image/jpeg',
      mediaType: 'image',
      size: 2450000,
      width: 1920,
      height: 1080,
      status: 'ready',
      isStored: true,
      storageIntent: 'library',
      createdAt: nowIso(-1440)
    }
  ],
  publishJobs: [
    {
      _id: 'job_1',
      postGroupId: 'grp_1',
      platform: 'instagram',
      platformConnectionId: { _id: 'conn_ig', accountHandle: '@alexrivera.film', accountName: 'Alex Rivera' },
      caption: 'One pocket light changed my entire desk setup. #filmmaking',
      status: 'queued',
      releaseStatus: 'not_required',
      scheduledAt: nowIso(180),
      createdAt: nowIso(-40)
    },
    {
      _id: 'job_2',
      postGroupId: 'grp_1',
      platform: 'youtube_shorts',
      platformConnectionId: { _id: 'conn_yt', accountHandle: '@alexrivera', accountName: 'Alex Rivera' },
      caption: 'Cinema lighting in a tiny bedroom with one pocket LED.',
      status: 'queued',
      releaseStatus: 'not_required',
      scheduledAt: nowIso(180),
      createdAt: nowIso(-40)
    },
    {
      _id: 'job_3',
      postGroupId: 'grp_2',
      platform: 'youtube',
      platformConnectionId: { _id: 'conn_yt', accountHandle: '@alexrivera', accountName: 'Alex Rivera' },
      caption: 'Full 2026 Minimalist Creator Desk Tour',
      status: 'published',
      releaseStatus: 'not_required',
      publishedAt: nowIso(-2880),
      providerPostId: 'yt_demo_1',
      providerPostUrl: 'https://youtube.com/watch?v=demo1',
      createdAt: nowIso(-2900)
    }
  ],
  publishedPosts: [
    {
      _id: 'post_1',
      postGroupId: 'grp_2',
      platform: 'youtube',
      platformConnectionId: { _id: 'conn_yt', accountHandle: '@alexrivera', accountName: 'Alex Rivera' },
      contentItemId: { _id: 'item_2', title: 'Unboxing & First Impressions' },
      caption: 'Full 2026 Minimalist Creator Desk Tour — every cable hidden.',
      status: 'published',
      publishedAt: nowIso(-2880),
      lastAnalyticsSyncAt: nowIso(-25),
      lastCommentCount: 2,
      providerPostId: 'yt_demo_1',
      providerPostUrl: 'https://youtube.com/watch?v=demo1',
      metrics: { views: 24800, likes: 1940, comments: 84, shares: 210, saves: 520, reactions: 1940 }
    },
    {
      _id: 'post_2',
      postGroupId: 'grp_2',
      platform: 'instagram',
      platformConnectionId: { _id: 'conn_ig', accountHandle: '@alexrivera.film', accountName: 'Alex Rivera' },
      contentItemId: { _id: 'item_1', title: '60s Pocket Light Demo' },
      caption: '3 lighting angles from a single pocket LED.',
      status: 'published',
      publishedAt: nowIso(-4320),
      lastAnalyticsSyncAt: nowIso(-25),
      lastCommentCount: 1,
      providerPostId: 'ig_demo_1',
      providerPostUrl: 'https://instagram.com/p/demo1',
      metrics: { views: 16400, likes: 1420, comments: 46, shares: 175, saves: 610, reactions: 1420 }
    }
  ],
  comments: [
    {
      _id: 'cmt_1',
      publishedPostId: 'post_1',
      platform: 'youtube',
      authorName: 'Samira K.',
      authorHandle: '@samirak',
      text: 'Which desk lamp is mounted behind the monitor?',
      likeCount: 14,
      replyCount: 0,
      isReplied: false,
      providerCreatedAt: nowIso(-190),
      accountReplies: []
    },
    {
      _id: 'cmt_2',
      publishedPostId: 'post_1',
      platform: 'youtube',
      authorName: 'Devon Brooks',
      authorHandle: '@devonb',
      text: 'Cleanest color grade I have seen all week.',
      likeCount: 9,
      replyCount: 1,
      isReplied: true,
      providerCreatedAt: nowIso(-520),
      accountReplies: [
        {
          _id: 'rep_1',
          platform: 'youtube',
          replyText: 'Appreciate it Devon! Shot on S-Log3.',
          createdAt: nowIso(-480)
        }
      ]
    },
    {
      _id: 'cmt_3',
      publishedPostId: 'post_2',
      platform: 'instagram',
      authorName: 'Liam Patel',
      authorHandle: '@liampatel',
      text: 'What Kelvin temp did you set for shot #2?',
      likeCount: 6,
      replyCount: 0,
      isReplied: false,
      providerCreatedAt: nowIso(-95),
      accountReplies: []
    }
  ],
  circulars: [
    {
      _id: 'circ_1',
      title: 'Pocket LED Creator Launch',
      productName: 'LumaMini Pro',
      productCategory: 'Lighting & Gear',
      productDescription: 'Ultra-compact bi-color LED panel for solo creators.',
      campaignObjective: 'Drive awareness via 60s before/after studio clips.',
      eligibilityRequirements: 'Active YouTube or Instagram channel.',
      brandDemands: '1 Reel + 1 YouTube Short.',
      judgingCriteria: 'Visual storytelling and engagement rate.',
      budgetAmount: 2500,
      currency: 'USD',
      status: 'published',
      platforms: ['youtube', 'instagram'],
      deliverables: { reels: 1, shorts: 1 },
      deadline: nowIso(60 * 24 * 10),
      brandRepId: { _id: 'demo_user_3', name: 'Jordan Lee' },
      createdAt: nowIso(-2880)
    },
    {
      _id: 'circ_2',
      title: 'Minimal Desk Mat Collab',
      productName: 'FeltDesk Matte',
      productCategory: 'Workspace',
      productDescription: 'Acoustic wool desk mat for editing setups.',
      campaignObjective: 'Feature in desk tour or workflow reel.',
      budgetAmount: 1200,
      currency: 'USD',
      status: 'published',
      platforms: ['instagram', 'tiktok'],
      deliverables: { reels: 1, tiktoks: 1 },
      deadline: nowIso(60 * 24 * 16),
      brandRepId: { _id: 'demo_user_3', name: 'Jordan Lee' },
      createdAt: nowIso(-4320)
    }
  ],
  applications: [
    {
      _id: 'appl_1',
      circularId: { _id: 'circ_1', title: 'Pocket LED Creator Launch' },
      creatorId: {
        _id: 'demo_user_1',
        name: 'Alex Rivera',
        email: 'creator@creatorops.dev',
        profile: { avatarUrl: '' }
      },
      status: 'shortlisted',
      message: 'Would love to shoot a 3-angle bedroom lighting breakdown.',
      commonPlatforms: ['youtube', 'instagram'],
      selectedPostIds: [],
      meanStatsSnapshot: {
        mean: { followers: 39850, views: 20600, likes: 1680, engagementRate: 8.4 }
      },
      createdAt: nowIso(-720)
    }
  ],
  notifications: [
    {
      _id: 'notif_1',
      title: 'Approval requested',
      message: 'Maya Chen submitted Rough Cut v2 — Pocket Light.',
      read: false,
      createdAt: nowIso(-60)
    },
    {
      _id: 'notif_2',
      title: 'Application shortlisted',
      message: 'You were shortlisted for Pocket LED Creator Launch.',
      read: false,
      createdAt: nowIso(-240)
    }
  ],
  events: [
    {
      _id: 'evt_1',
      eventType: 'publish_queued',
      message: 'Queued 2 platform posts for Spring Gear Launch.',
      actorId: { _id: 'demo_user_1', name: 'Alex Rivera', role: 'content_creator' },
      createdAt: nowIso(-40)
    },
    {
      _id: 'evt_2',
      eventType: 'deliverable_submitted',
      message: 'Maya Chen submitted Rough Cut v2 — Pocket Light.',
      actorId: { _id: 'demo_user_2', name: 'Maya Chen', role: 'content_creator' },
      createdAt: nowIso(-120)
    },
    {
      _id: 'evt_3',
      eventType: 'post_published',
      message: 'Published Full 2026 Minimalist Creator Desk Tour to YouTube.',
      actorId: { _id: 'demo_user_1', name: 'Alex Rivera', role: 'content_creator' },
      createdAt: nowIso(-2880)
    }
  ],
  reviews: [
    {
      _id: 'rev_1',
      rating: 5,
      comment: 'Fast turnaround and crisp color work.',
      collaborationContext: 'Spring Gear Launch',
      reviewerId: { _id: 'demo_user_3', name: 'Jordan Lee' },
      createdAt: nowIso(-7200)
    }
  ],
  settings: {
    temporaryMediaRetentionSeconds: 7 * 24 * 60 * 60,
    temporaryMediaStorageHardDeleteSeconds: 30 * 24 * 60 * 60,
    temporaryUploadHardDeleteSeconds: 30 * 24 * 60 * 60
  },
  teams: [],
  teamInvitations: []
};

const ALL_PLATFORMS = [
  { platform: 'youtube', displayName: 'YouTube', helperText: 'Long-form & Shorts', configured: true, connectAllowedForCurrentUser: true },
  { platform: 'instagram', displayName: 'Instagram', helperText: 'Reels, Posts & Stories', configured: true, connectAllowedForCurrentUser: true },
  { platform: 'tiktok', displayName: 'TikTok', helperText: 'Short-form video', configured: true, connectAllowedForCurrentUser: true },
  { platform: 'x', displayName: 'X', helperText: 'Posts & video clips', configured: true, connectAllowedForCurrentUser: true },
  { platform: 'facebook', displayName: 'Facebook', helperText: 'Pages & Reels', configured: true, connectAllowedForCurrentUser: true },
  { platform: 'linkedin', displayName: 'LinkedIn', helperText: 'Creator posts', configured: true, connectAllowedForCurrentUser: true },
  { platform: 'threads', displayName: 'Threads', helperText: 'Text & visual threads', configured: true, connectAllowedForCurrentUser: true },
  { platform: 'pinterest', displayName: 'Pinterest', helperText: 'Pins & Idea Pins', configured: true, connectAllowedForCurrentUser: true }
];

const PLATFORM_RULES = ALL_PLATFORMS.map(p => ({
  platform: p.platform,
  displayName: p.displayName,
  maxCaptionLength: p.platform === 'x' ? 280 : p.platform === 'youtube' ? 5000 : 2200,
  maxHashtags: p.platform === 'instagram' ? 30 : 10,
  supportsVideo: true,
  supportsImage: p.platform !== 'youtube',
  supportsCarousel: ['instagram', 'facebook', 'linkedin', 'x'].includes(p.platform)
}));

const parseBody = body => {
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch (_error) {
      return {};
    }
  }
  return body;
};

const buildPostGroups = () => {
  const byGroup = new Map();
  for (const post of state.publishedPosts) {
    const gid = post.postGroupId || post._id;
    if (!byGroup.has(gid)) {
      byGroup.set(gid, {
        id: gid,
        postGroupId: gid,
        caption: post.caption,
        createdAt: post.publishedAt,
        platforms: [],
        posts: [],
        totals: { views: 0, likes: 0, reactions: 0, comments: 0, shares: 0, saves: 0 },
        comments: [],
        platformBreakdown: []
      });
    }
    const g = byGroup.get(gid);
    g.platforms.push(post.platform);
    g.posts.push(post);
    const m = post.metrics || {};
    g.totals.views += m.views || 0;
    g.totals.likes += m.likes || 0;
    g.totals.reactions += m.reactions || 0;
    g.totals.comments += m.comments || 0;
    g.totals.shares += m.shares || 0;
    g.totals.saves += m.saves || 0;
    g.platformBreakdown.push({
      platform: post.platform,
      postId: post._id,
      post,
      metrics: m
    });
    const postComments = state.comments.filter(c => c.publishedPostId === post._id);
    g.comments.push(...postComments);
  }
  return [...byGroup.values()];
};

const buildAnalyticsSummary = () => {
  const totals = { views: 0, likes: 0, reactions: 0, comments: 0, shares: 0, saves: 0 };
  for (const p of state.publishedPosts) {
    const m = p.metrics || {};
    totals.views += m.views || 0;
    totals.likes += m.likes || 0;
    totals.reactions += m.reactions || 0;
    totals.comments += m.comments || 0;
    totals.shares += m.shares || 0;
    totals.saves += m.saves || 0;
  }
  return {
    totalPublishedPosts: state.publishedPosts.length,
    totalMetricSnapshots: state.publishedPosts.length * 4,
    totals
  };
};

const buildCreatorStats = () => {
  const summary = buildAnalyticsSummary();
  const eng =
    summary.totals.views > 0
      ? Number(
          (((summary.totals.likes + summary.totals.comments + summary.totals.shares) /
            summary.totals.views) *
            100).toFixed(1)
        )
      : 0;
  return {
    combinedStats: {
      views: summary.totals.views,
      likes: summary.totals.likes,
      comments: summary.totals.comments,
      shares: summary.totals.shares,
      engagementRate: eng
    },
    platformStats: state.publishedPosts.map(p => ({
      platform: p.platform,
      views: p.metrics?.views || 0,
      likes: p.metrics?.likes || 0,
      comments: p.metrics?.comments || 0,
      shares: p.metrics?.shares || 0,
      posts: 1
    }))
  };
};

export async function mockApiFetch(rawPath, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const url = new URL(rawPath, 'http://mock.local');
  const path = url.pathname;
  const body = parseBody(options.body);

  // ── Auth ────────────────────────────────────────────────────────────────
  if (path === '/api/auth/me') {
    return { user: state.user };
  }
  if (path === '/api/auth/login') {
    const email = (body.email || '').trim() || state.user.email;
    const isBrand = email.toLowerCase().includes('brand');
    const user = isBrand
      ? { ...state.user, _id: 'demo_user_3', id: 'demo_user_3', name: 'Jordan Lee', email, role: 'brand_rep', roles: ['brand_rep'] }
      : { ...state.user, email };
    state.user = user;
    return { token: 'demo-token', user };
  }
  if (path === '/api/auth/register') {
    const role = body.role || 'content_creator';
    state.user = {
      ...state.user,
      name: (body.name || '').trim() || state.user.name,
      email: (body.email || '').trim() || state.user.email,
      role,
      roles: [role]
    };
    return { token: 'demo-token', user: state.user };
  }

  // ── Campaigns ───────────────────────────────────────────────────────────
  if (path === '/api/campaigns' && method === 'GET') {
    return { data: { campaigns: state.campaigns } };
  }
  if (path === '/api/campaigns' && method === 'POST') {
    const created = {
      _id: nextId('camp'),
      name: body.name || body.title || 'New Campaign',
      title: body.name || body.title || 'New Campaign',
      goal: body.goal || '',
      status: body.status || 'active',
      platforms: body.platforms?.length ? body.platforms : ['instagram', 'youtube'],
      createdAt: nowIso()
    };
    state.campaigns = [created, ...state.campaigns];
    return { data: { campaign: created } };
  }
  const campSummaryMatch = path.match(/^\/api\/campaigns\/([^/]+)\/publish-summary$/);
  if (campSummaryMatch) {
    return {
      data: {
        summary: {
          published: state.publishJobs.filter(j => j.status === 'published').length,
          queued: state.publishJobs.filter(j => j.status === 'queued').length,
          failed: 0
        }
      }
    };
  }
  const campTrackMatch = path.match(/^\/api\/campaigns\/([^/]+)\/tracking$/);
  if (campTrackMatch) {
    return {
      data: {
        tracking: {
          totalContentItems: state.contentItems.length,
          totalVariants: state.variants.length,
          totalPublishJobs: state.publishJobs.length,
          publishedPostCount: state.publishedPosts.length,
          syncedMetrics: { snapshots: 8 },
          variantsByStatus: { approved: 1, scheduled: 1, published: 2, rejected: 0, changes_requested: 0 },
          platformBreakdown: {},
          accountBreakdown: {}
        }
      }
    };
  }
  const campIdMatch = path.match(/^\/api\/campaigns\/([^/]+)$/);
  if (campIdMatch) {
    const found = state.campaigns.find(c => c._id === campIdMatch[1]) || state.campaigns[0];
    if (method === 'PATCH') {
      Object.assign(found, body);
    }
    return { data: { campaign: found } };
  }

  // ── Content & Variants ──────────────────────────────────────────────────
  if (path === '/api/content/mine') {
    return { data: { tasks: state.contentItems } };
  }
  const contentByCamp = path.match(/^\/api\/content\/campaign\/([^/]+)$/);
  if (contentByCamp) {
    const items = state.contentItems.filter(i => i.campaignId === contentByCamp[1]);
    return { data: { contentItems: items, items } };
  }
  const contentVariants = path.match(/^\/api\/content\/([^/]+)\/variants$/);
  if (contentVariants) {
    const list = state.variants.filter(v => v.contentItemId === contentVariants[1]);
    return { data: { variants: list } };
  }
  const contentVersions = path.match(/^\/api\/content\/([^/]+)\/versions$/);
  if (contentVersions) {
    return { data: { versions: [{ _id: 'ver_1', version: 1, createdAt: nowIso(-120), summary: 'Initial draft' }] } };
  }
  if (path === '/api/content' && method === 'POST') {
    const created = {
      _id: nextId('item'),
      campaignId: body.campaignId || state.campaigns[0]?._id,
      title: body.title || 'New Content Item',
      body: body.body || body.description || '',
      status: 'draft',
      platforms: body.platforms || ['instagram'],
      currentVersion: 1,
      isBlocked: false,
      createdAt: nowIso()
    };
    state.contentItems = [created, ...state.contentItems];
    return { data: { contentItem: created } };
  }
  const contentStatus = path.match(/^\/api\/content\/([^/]+)\/status$/);
  if (contentStatus && method === 'PATCH') {
    const item = state.contentItems.find(i => i._id === contentStatus[1]);
    if (item) item.status = body.status || item.status;
    return { data: { contentItem: item } };
  }

  // ── Approvals & Collaboration ───────────────────────────────────────────
  if (path === '/api/approvals/pending') {
    return { data: { approvals: state.approvals.filter(a => a.status === 'pending') } };
  }
  const approvalAction = path.match(/^\/api\/approvals\/([^/]+)\/(approve|reject|request-changes)$/);
  if (approvalAction && method === 'POST') {
    const target = state.approvals.find(a => a._id === approvalAction[1]);
    const nextStatus =
      approvalAction[2] === 'approve'
        ? 'approved'
        : approvalAction[2] === 'reject'
          ? 'rejected'
          : 'changes_requested';
    if (target) target.status = nextStatus;
    return { data: { approval: target || { _id: approvalAction[1], status: nextStatus } } };
  }
  if (path === '/api/collab/deliverables' && method === 'GET') {
    return { data: { deliverables: state.deliverables } };
  }
  if (path === '/api/collab/deliverables' && method === 'POST') {
    const created = { _id: nextId('deliv'), ...body, status: 'submitted', revision: 1, createdAt: nowIso() };
    state.deliverables = [created, ...state.deliverables];
    return { data: { deliverable: created } };
  }
  const delivAction = path.match(/^\/api\/collab\/deliverables\/([^/]+)\/(approve|reject|request-changes|submit)$/);
  if (delivAction && method === 'POST') {
    const d = state.deliverables.find(x => x._id === delivAction[1]);
    if (d) d.status = delivAction[2] === 'approve' ? 'approved' : delivAction[2];
    return { data: { deliverable: d } };
  }
  if (path === '/api/collab/handoffs' && method === 'GET') {
    return { data: { handoffs: state.handoffs } };
  }
  const handoffRespond = path.match(/^\/api\/collab\/handoffs\/([^/]+)\/respond$/);
  if (handoffRespond && method === 'POST') {
    const h = state.handoffs.find(x => x._id === handoffRespond[1]);
    if (h) h.status = body.status || 'accepted';
    return { data: { handoff: h } };
  }
  const projMsg = path.match(/^\/api\/collab\/projects\/([^/]+)\/messages$/);
  if (projMsg) {
    const pid = projMsg[1];
    if (method === 'POST') {
      const m = { _id: nextId('msg'), senderId: state.user, text: body.text || '', createdAt: nowIso() };
      state.projectMessages[pid] = [...(state.projectMessages[pid] || []), m];
      return { data: { message: m } };
    }
    return { data: { messages: state.projectMessages[pid] || [] } };
  }

  // ── AI Writer (Scripts + Captions + Repurpose) ──────────────────────────
  if (path === '/api/scripts' && method === 'GET') {
    return { data: { conversations: state.scripts } };
  }
  const scriptConvert = path.match(/^\/api\/scripts\/([^/]+)\/convert-to-content$/);
  if (scriptConvert && method === 'POST') {
    const s = state.scripts.find(x => x._id === scriptConvert[1]) || state.scripts[0];
    const item = {
      _id: nextId('item'),
      campaignId: body.campaignId || state.campaigns[0]?._id,
      title: s?.finalScript?.title || s?.title || 'Script Draft',
      body: s?.finalScript?.voiceover || '',
      status: 'draft',
      platforms: [s?.platform || 'instagram'],
      currentVersion: 1,
      createdAt: nowIso()
    };
    state.contentItems = [item, ...state.contentItems];
    return { data: { contentItem: item } };
  }
  const scriptById = path.match(/^\/api\/scripts\/([^/]+)$/);
  if (scriptById && method === 'GET') {
    const conv = state.scripts.find(x => x._id === scriptById[1]) || state.scripts[0];
    return { data: { conversation: conv } };
  }
  if (path === '/api/ai/script' && method === 'POST') {
    const prompt = String(body.message || body.prompt || '').trim();
    const platform = body.platform || 'instagram';
    const scriptType = body.scriptType || 'reel script';
    let conv = body.conversationId
      ? state.scripts.find(x => x._id === body.conversationId)
      : null;

    const replyText = `Here is a crisp ${scriptType} for ${platform}:\n\nHook: "${prompt.slice(0, 60) || 'Stop scrolling — watch this setup.'}"\n\nScene 1: Open with the final result in the first 2 seconds.\nScene 2: Walk through the 3 steps quickly with tight cuts.\nCTA: "Save this and try it on your next post."`;

    const finalScript = {
      title: prompt.slice(0, 48) || 'New Video Script',
      hook: prompt.slice(0, 72) || 'Stop scrolling — watch this setup.',
      cta: 'Save this and try it on your next post.',
      estimatedDuration: '35 seconds',
      scenes: [
        { sceneNumber: 1, label: 'Hook', description: 'Show the final result in the first 2 seconds.' },
        { sceneNumber: 2, label: 'Breakdown', description: 'Walk through the key steps with tight visual cuts.' },
        { sceneNumber: 3, label: 'Close', description: 'Deliver the takeaway and call to action.' }
      ],
      voiceover: `${prompt || 'Here is the cleanest workflow to level up your content.'} Open with the payoff, keep every cut tight, and save this for your next shoot.`
    };

    if (!conv) {
      conv = {
        _id: nextId('script'),
        title: finalScript.title,
        platform,
        scriptType,
        aiProvider: 'demo',
        createdAt: nowIso(),
        updatedAt: nowIso(),
        messages: [
          { role: 'user', content: prompt },
          { role: 'assistant', content: replyText }
        ],
        finalScript
      };
      state.scripts = [conv, ...state.scripts];
    } else {
      conv.messages = [
        ...(conv.messages || []),
        { role: 'user', content: prompt },
        { role: 'assistant', content: replyText }
      ];
      conv.finalScript = finalScript;
      conv.updatedAt = nowIso();
    }
    return { data: { conversation: conv, reply: replyText, finalScript } };
  }
  if (path === '/api/ai/customize-captions' && method === 'POST') {
    const base = String(body.baseCaption || '').trim() || 'Fresh drop from the studio.';
    const targets = body.connectionTargets || [];
    const results = targets.map(t => {
      const conn = state.connections.find(c => c._id === t.connectionId);
      const handle = conn?.accountHandle || '@alexrivera';
      const suffix =
        t.platform === 'x'
          ? ''
          : t.platform === 'youtube' || t.platform === 'youtube_shorts'
            ? '\n\nSubscribe for weekly breakdowns. #shorts #creator'
            : '\n\nSave this for later. #creator #workflow';
      return {
        connectionId: t.connectionId,
        platform: t.platform,
        accountHandle: handle,
        caption: `${base}${suffix}`,
        hashtags: ['#creator', '#workflow'],
        hook: base.split('.')[0],
        cta: 'Save this for later.',
        brandScore: 93,
        readinessScore: 96,
        warnings: [],
        suggestions: [],
        aiProvider: 'demo'
      };
    });
    return { data: { results } };
  }
  if (path === '/api/ai/repurpose' && method === 'POST') {
    const variant = {
      _id: nextId('var'),
      contentItemId: body.contentItemId,
      platform: body.platform || 'instagram',
      hook: 'Quick visual breakdown.',
      caption: 'Adapted for this platform with a clean hook and CTA.',
      cta: 'Follow for more.',
      hashtags: ['#creator'],
      status: 'draft',
      brandScore: 91,
      readinessScore: 94,
      aiProvider: 'demo'
    };
    state.variants = [variant, ...state.variants];
    return { data: { variants: [variant], variant } };
  }

  // ── Media ───────────────────────────────────────────────────────────────
  if (path === '/api/media/resumable/start' && method === 'POST') {
    const size = Number(body.size || 1024);
    const asset = {
      _id: nextId('media'),
      originalName: body.originalName || 'upload.mp4',
      mimeType: body.mimeType || 'image/jpeg',
      mediaType: String(body.mimeType || '').startsWith('video/') ? 'video' : 'image',
      size,
      status: 'ready',
      isStored: true,
      storageIntent: body.storageIntent || 'temporary_publish',
      createdAt: nowIso()
    };
    state.mediaAssets = [asset, ...state.mediaAssets];
    return {
      data: {
        session: {
          _id: nextId('sess'),
          status: 'completed',
          bytesReceived: size,
          verifiedBytesReceived: size,
          size,
          chunkSize: size,
          mediaAsset: asset
        },
        mediaAsset: asset
      }
    };
  }
  if (path.startsWith('/api/media/resumable/')) {
    return { data: { session: { status: 'completed' }, ok: true } };
  }
  if (path === '/api/media' && method === 'GET') {
    return { data: { mediaAssets: state.mediaAssets } };
  }
  const mediaIdMatch = path.match(/^\/api\/media\/([^/]+)$/);
  if (mediaIdMatch) {
    if (method === 'PATCH') {
      const asset = state.mediaAssets.find(a => a._id === mediaIdMatch[1]);
      if (asset) Object.assign(asset, body);
      return { data: { mediaAsset: asset } };
    }
    if (method === 'DELETE') {
      state.mediaAssets = state.mediaAssets.filter(a => a._id !== mediaIdMatch[1]);
      return { data: { deleted: true } };
    }
  }

  // ── Connected Accounts & Formats ────────────────────────────────────────
  if (path === '/api/platform-connections' && method === 'GET') {
    return { data: { connections: state.connections } };
  }
  if (path === '/api/platform-connections/status' || path === '/api/platform-connections/capabilities') {
    const platforms = ALL_PLATFORMS.map(p => ({
      ...p,
      connectedCount: state.connections.filter(c => c.platform === p.platform && c.status === 'connected').length,
      capabilities: { publish: true, schedule: true, analytics: true, comments: true, replies: true, upload: true, delete: true }
    }));
    return { data: { platforms, connections: state.connections } };
  }
  const oauthStart = path.match(/^\/api\/oauth\/([^/]+)\/start$/);
  if (oauthStart) {
    const platform = oauthStart[1];
    const existing = state.connections.find(c => c.platform === platform);
    if (!existing) {
      state.connections.push({
        _id: nextId('conn'),
        platform,
        accountName: state.user.name,
        accountHandle: `@${state.user.name.toLowerCase().replace(/\s+/g, '')}`,
        status: 'connected',
        lastHealthCheckAt: nowIso(),
        capabilities: { publish: true, schedule: true, analytics: true, comments: true, replies: true, upload: true, delete: true }
      });
    } else {
      existing.status = 'connected';
    }
    return { data: { connected: true, message: `${platform} connected (demo mode).` } };
  }
  const connAction = path.match(/^\/api\/platform-connections\/([^/]+)\/(health-check|refresh|disconnect)$/);
  if (connAction && method === 'POST') {
    const conn = state.connections.find(c => c._id === connAction[1]);
    if (conn) {
      if (connAction[2] === 'disconnect') conn.status = 'disconnected';
      if (connAction[2] === 'health-check' || connAction[2] === 'refresh') {
        conn.status = 'connected';
        conn.lastHealthCheckAt = nowIso();
      }
    }
    return { data: { connection: conn } };
  }
  const connDelete = path.match(/^\/api\/platform-connections\/([^/]+)$/);
  if (connDelete && method === 'DELETE') {
    state.connections = state.connections.filter(c => c._id !== connDelete[1]);
    return { data: { deleted: true } };
  }
  if (path === '/api/platform-formats') {
    return { data: { rules: PLATFORM_RULES } };
  }

  // ── Publishing ──────────────────────────────────────────────────────────
  if (path === '/api/publish/settings') {
    return { data: { settings: state.settings } };
  }
  if (path === '/api/publish/jobs' && method === 'GET') {
    return { data: { publishJobs: state.publishJobs } };
  }
  if (path === '/api/publish/releases') {
    return { data: { releases: [] } };
  }
  if (path === '/api/publish/media-plan' || path === '/api/publish/validate') {
    return { data: { valid: true, ok: true, plan: [], issues: [], oversized: [] } };
  }
  if ((path === '/api/publish/now' || path === '/api/publish/schedule') && method === 'POST') {
    const isNow = path === '/api/publish/now';
    const postGroupId = body.postGroupId || nextId('grp');
    const platform = body.platform || 'instagram';
    const conn = state.connections.find(c => c._id === body.platformConnectionId) || state.connections[0];
    const job = {
      _id: nextId('job'),
      postGroupId,
      platform,
      platformConnectionId: conn,
      caption: body.caption || '',
      status: isNow ? 'published' : 'queued',
      releaseStatus: 'not_required',
      scheduledAt: body.scheduledAt || nowIso(60),
      publishedAt: isNow ? nowIso() : undefined,
      providerPostUrl: isNow ? `https://${platform}.example/p/${postGroupId}` : undefined,
      createdAt: nowIso()
    };
    state.publishJobs = [job, ...state.publishJobs];
    if (isNow) {
      state.publishedPosts = [
        {
          _id: nextId('post'),
          postGroupId,
          platform,
          platformConnectionId: conn,
          caption: body.caption || '',
          status: 'published',
          publishedAt: nowIso(),
          lastAnalyticsSyncAt: nowIso(),
          lastCommentCount: 0,
          providerPostId: `demo_${Date.now()}`,
          providerPostUrl: job.providerPostUrl,
          metrics: { views: 0, likes: 0, comments: 0, shares: 0, saves: 0, reactions: 0 }
        },
        ...state.publishedPosts
      ];
    }
    return { data: { publishJob: job, job } };
  }
  const jobControl = path.match(/^\/api\/publish\/jobs\/([^/]+)\/(pause|resume|cancel|retry|delete)$/);
  if (jobControl && method === 'POST') {
    const [, jid, action] = jobControl;
    if (action === 'delete') {
      state.publishJobs = state.publishJobs.filter(j => j._id !== jid);
      return { data: { deleted: true } };
    }
    const job = state.publishJobs.find(j => j._id === jid);
    if (job) {
      if (action === 'pause') job.status = 'paused';
      if (action === 'resume' || action === 'retry') job.status = 'queued';
      if (action === 'cancel') job.status = 'cancelled';
    }
    return { data: { publishJob: job } };
  }
  const groupDelete = path.match(/^\/api\/publish\/groups\/([^/]+)\/delete$/);
  if (groupDelete && method === 'POST') {
    state.publishJobs = state.publishJobs.filter(j => j.postGroupId !== groupDelete[1]);
    return { data: { deleted: true } };
  }

  // ── Social Analytics, Posts & Inbox ─────────────────────────────────────
  if (path === '/api/social/analytics/summary') {
    return { data: { summary: buildAnalyticsSummary() } };
  }
  if (path === '/api/social/post-groups' && method === 'GET') {
    return { data: { groups: buildPostGroups() } };
  }
  const pgSync = path.match(/^\/api\/social\/post-groups\/([^/]+)\/sync$/);
  if (pgSync && method === 'POST') {
    return { data: { message: 'Synced latest platform metrics.', results: [{ ok: true, platform: 'youtube' }] } };
  }
  const pgDetail = path.match(/^\/api\/social\/post-groups\/([^/]+)$/);
  if (pgDetail && method === 'GET') {
    const group = buildPostGroups().find(g => g.id === pgDetail[1]) || buildPostGroups()[0];
    return { data: { group } };
  }
  if (path === '/api/social/posts' && method === 'GET') {
    return { data: { posts: state.publishedPosts } };
  }
  if (path === '/api/social/post-thumbnails' && method === 'POST') {
    return { data: { thumbnails: {} } };
  }
  const postComments = path.match(/^\/api\/social\/posts\/([^/]+)\/comments$/);
  if (postComments) {
    return { data: { comments: state.comments.filter(c => c.publishedPostId === postComments[1]) } };
  }
  const postMetrics = path.match(/^\/api\/social\/posts\/([^/]+)\/metrics$/);
  if (postMetrics) {
    const p = state.publishedPosts.find(x => x._id === postMetrics[1]) || state.publishedPosts[0];
    const m = p?.metrics || { views: 1200, likes: 120, comments: 14, shares: 8, saves: 22 };
    return {
      data: {
        metrics: [
          { collectedAt: nowIso(-2880), ...m, views: Math.round((m.views || 0) * 0.4) },
          { collectedAt: nowIso(-1440), ...m, views: Math.round((m.views || 0) * 0.75) },
          { collectedAt: nowIso(-30), ...m }
        ]
      }
    };
  }
  const postSync = path.match(/^\/api\/social\/posts\/([^/]+)\/sync$/);
  if (postSync && method === 'POST') {
    const p = state.publishedPosts.find(x => x._id === postSync[1]);
    if (p) p.lastAnalyticsSyncAt = nowIso();
    return { data: { post: p, ok: true } };
  }
  const commentReply = path.match(/^\/api\/social\/comments\/([^/]+)\/reply$/);
  if (commentReply && method === 'POST') {
    const c = state.comments.find(x => x._id === commentReply[1]);
    const reply = {
      _id: nextId('rep'),
      platform: c?.platform || 'youtube',
      replyText: body.replyText || '',
      createdAt: nowIso()
    };
    if (c) {
      c.isReplied = true;
      c.replyCount = (c.replyCount || 0) + 1;
      c.accountReplies = [...(c.accountReplies || []), reply];
    }
    return { data: { reply } };
  }
  const nestedReply = path.match(/^\/api\/social\/replies\/([^/]+)\/reply$/);
  if (nestedReply && method === 'POST') {
    return { data: { reply: { _id: nextId('rep'), replyText: body.replyText || '', createdAt: nowIso() } } };
  }

  // ── Statistics ──────────────────────────────────────────────────────────
  if (path === '/api/statistics/creator') {
    return { data: { statistics: buildCreatorStats() } };
  }
  if (path === '/api/statistics/snapshot' && method === 'POST') {
    return { data: { snapshot: { _id: nextId('snap'), createdAt: nowIso() } } };
  }

  // ── Brand Circulars & Applications ──────────────────────────────────────
  if (path === '/api/brand-circulars' && method === 'GET') {
    return { data: { circulars: state.circulars } };
  }
  if (path === '/api/brand-circulars' && method === 'POST') {
    const created = {
      _id: nextId('circ'),
      ...body,
      status: body.status || 'published',
      brandRepId: state.user,
      createdAt: nowIso()
    };
    state.circulars = [created, ...state.circulars];
    return { data: { circular: created } };
  }
  const circElig = path.match(/^\/api\/brand-circulars\/([^/]+)\/eligibility$/);
  if (circElig) {
    return {
      data: {
        eligible: true,
        missingPlatforms: [],
        availablePosts: state.publishedPosts,
        meanStatistics: { mean: { followers: 39850, views: 20600, likes: 1680, engagementRate: 8.4 }, platforms: [] }
      }
    };
  }
  const circApply = path.match(/^\/api\/brand-circulars\/([^/]+)\/apply$/);
  if (circApply && method === 'POST') {
    const circ = state.circulars.find(c => c._id === circApply[1]);
    const app = {
      _id: nextId('appl'),
      circularId: circ || { _id: circApply[1], title: 'Opportunity' },
      creatorId: state.user,
      status: 'submitted',
      message: body.message || '',
      selectedPostIds: body.selectedPostIds || [],
      commonPlatforms: circ?.platforms || ['youtube', 'instagram'],
      createdAt: nowIso()
    };
    state.applications = [app, ...state.applications];
    return { data: { application: app } };
  }
  const circTransition = path.match(/^\/api\/brand-circulars\/([^/]+)\/(publish|close|archive)$/);
  if (circTransition && method === 'POST') {
    const circ = state.circulars.find(c => c._id === circTransition[1]);
    if (circ) circ.status = circTransition[2] === 'publish' ? 'published' : circTransition[2] === 'close' ? 'closed' : 'archived';
    return { data: { circular: circ } };
  }
  const circApps = path.match(/^\/api\/brand-circulars\/([^/]+)\/applications$/);
  if (circApps) {
    return { data: { applications: state.applications } };
  }
  const circById = path.match(/^\/api\/brand-circulars\/([^/]+)$/);
  if (circById) {
    const circ = state.circulars.find(c => c._id === circById[1]) || state.circulars[0];
    return { data: { circular: circ } };
  }
  if (path === '/api/applications' && method === 'GET') {
    return { data: { applications: state.applications } };
  }
  const appAction = path.match(/^\/api\/applications\/([^/]+)\/(shortlist|accept|reject|view-profile)$/);
  if (appAction && method === 'POST') {
    const app = state.applications.find(a => a._id === appAction[1]);
    if (app && appAction[2] !== 'view-profile') {
      app.status = appAction[2] === 'shortlist' ? 'shortlisted' : appAction[2] === 'accept' ? 'accepted' : 'rejected';
    }
    return { data: { application: app } };
  }
  const appProfile = path.match(/^\/api\/applications\/([^/]+)\/creator-profile$/);
  if (appProfile) {
    const app = state.applications.find(a => a._id === appProfile[1]) || state.applications[0];
    return {
      data: {
        profile: {
          creator: state.user,
          circular: state.circulars[0],
          application: app,
          meanStatistics: { mean: { followers: 39850, views: 20600, likes: 1680, engagementRate: 8.4 }, platforms: [] },
          submittedMeanStatistics: { mean: { followers: 38000, views: 19200, likes: 1550, engagementRate: 8.1 }, platforms: [] },
          posts: state.publishedPosts,
          reviews: state.reviews
        }
      }
    };
  }

  // ── Brand Profile ───────────────────────────────────────────────────────
  if (path === '/api/brand-profile') {
    if (method === 'POST' || method === 'PATCH') {
      state.brandProfile = { ...state.brandProfile, ...body };
    }
    return { data: { brandProfile: state.brandProfile } };
  }

  // ── Teams ───────────────────────────────────────────────────────────────
  if (path === '/api/teams' && method === 'GET') {
    return { data: { teams: state.teams, personalWorkspace: { _id: 'ws_personal_1', name: 'Personal' } } };
  }
  if (path === '/api/teams' && method === 'POST') {
    const team = {
      _id: nextId('team'),
      name: body.name || 'New Team',
      description: body.description || '',
      owner: state.user,
      settings: { requirePublishApproval: false }
    };
    state.teams = [team, ...state.teams];
    return { data: { team } };
  }
  if (path === '/api/teams/invitations') {
    return { data: { invitations: state.teamInvitations } };
  }
  if (path === '/api/teams/permissions') {
    return { data: { permissionGroups: [] } };
  }
  if (path === '/api/teams/current') {
    return {
      data: {
        team: state.teams[0] || { _id: 'ws_personal_1', name: 'Personal Workspace', owner: state.user, settings: {} },
        members: [{ _id: 'mem_1', userId: state.user, role: { name: 'Owner' } }],
        roles: [{ _id: 'role_owner', name: 'Owner', isOwner: true, permissions: ['*'] }],
        viewer: { isOwner: true, role: { name: 'Owner' }, permissions: ['*'] },
        pendingInvitations: []
      }
    };
  }

  // ── Profile & Reviews ───────────────────────────────────────────────────
  if (path === '/api/users/profile' && method === 'PUT') {
    state.user = {
      ...state.user,
      name: body.name || state.user.name,
      profile: {
        ...state.user.profile,
        bio: body.bio ?? state.user.profile.bio,
        location: body.location ?? state.user.profile.location,
        avatarUrl: body.avatarUrl ?? state.user.profile.avatarUrl,
        socialLinks: body.socialLinks ?? state.user.profile.socialLinks
      }
    };
    return { data: { user: state.user } };
  }
  const userProfile = path.match(/^\/api\/users\/profile\/([^/]+)$/);
  if (userProfile) {
    return { data: { user: state.user, brandProfile: state.brandProfile, reviews: state.reviews } };
  }
  const userReview = path.match(/^\/api\/users\/([^/]+)\/reviews$/);
  if (userReview && method === 'POST') {
    const rev = { _id: nextId('rev'), ...body, reviewerId: state.user, createdAt: nowIso() };
    state.reviews = [rev, ...state.reviews];
    return { data: { review: rev } };
  }

  // ── Calendar, Notifications, Events, Public & Admin ─────────────────────
  if (path === '/api/calendar/feed') {
    return {
      data: {
        events: [
          { _id: 'cal_1', title: 'Pocket Light Reel (Instagram)', type: 'scheduled_post', platform: 'instagram', date: nowIso(180) },
          { _id: 'cal_2', title: 'Desk Tour (YouTube)', type: 'published_post', platform: 'youtube', date: nowIso(-2880) },
          { _id: 'cal_3', title: 'Pocket LED Launch Deadline', type: 'deadline', date: nowIso(60 * 24 * 10) }
        ]
      }
    };
  }
  if (path === '/api/notifications' && method === 'GET') {
    return { data: { notifications: state.notifications } };
  }
  const notifRead = path.match(/^\/api\/notifications\/([^/]+)\/read$/);
  if (notifRead && method === 'POST') {
    const n = state.notifications.find(x => x._id === notifRead[1]);
    if (n) n.read = true;
    return { data: { notification: n } };
  }
  if (path === '/api/events') {
    return { data: { events: state.events } };
  }
  if (path === '/api/public/stats') {
    return {
      data: {
        counts: { creators: 1420, publishedPosts: 18400, campaigns: 3200 },
        recentActivity: []
      }
    };
  }
  if (path === '/api/admin/users' && method === 'GET') {
    return { data: { users: state.users } };
  }
  const adminRole = path.match(/^\/api\/admin\/users\/([^/]+)\/roles$/);
  if (adminRole && method === 'PATCH') {
    const u = state.users.find(x => x._id === adminRole[1]);
    if (u && Array.isArray(body.roles)) u.roles = body.roles;
    return { data: { user: u } };
  }
  if (path === '/api/admin/settings') {
    if (method === 'PATCH') state.settings = { ...state.settings, ...body };
    return { data: { settings: state.settings } };
  }

  // Fallback for any other endpoint — always succeed cleanly in frontend-only mode
  return { ok: true, data: {} };
}
