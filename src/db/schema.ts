import {
  integer,
  pgTable,
  real,
  serial,
  text,
  timestamp,
  unique,
  boolean,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  role: text("role").notNull().default("user"),
});

export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  teacher: text("teacher").notNull(),
  faculty: text("faculty").notNull(),
  day: text("day").notNull(),
  period: integer("period").notNull(),
  semester: text("semester").notNull().default("春学期"),
  credits: integer("credits").notNull().default(2),
  studentcount: integer("studentcount").notNull().default(0),
  attendance: text("attendance").notNull().default("未設定"),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  courseId: integer("course_id")
    .notNull()
    .references(() => courses.id),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  easy: real("easy").notNull(),
  interesting: real("interesting").notNull().default(3),
  gradeScore: integer("grade_score").notNull().default(3),
  tags: text("tags").array().notNull().default([]),
  text: text("text").notNull(),
  helpful: integer("helpful").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  takenYear: integer("taken_year"),
});

// 「参考になった」の1人1回管理テーブル
export const reviewLikes = pgTable(
  "review_likes",
  {
    id: serial("id").primaryKey(),
    reviewId: integer("review_id")
      .notNull()
      .references(() => reviews.id, { onDelete: "cascade" }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [unique("review_likes_review_user_unique").on(t.reviewId, t.userId)],
);

// 未登録授業リクエスト保存テーブル
export const courseRequests = pgTable("course_requests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  courseName: text("course_name").notNull(),
  teacher: text("teacher").notNull().default(""),
  faculty: text("faculty").notNull(),
  memo: text("memo").notNull().default(""),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// お気に入り授業テーブル（1人1授業につき1件）
export const favorites = pgTable(
  "favorites",
  {
    id: serial("id").primaryKey(),
    courseId: integer("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    memo: text("memo"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [unique("favorites_course_user_unique").on(t.courseId, t.userId)],
);

export const circles = pgTable("circles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  status: text("status").notNull().default("pending"), // "pending" | "approved" | "rejected"
  inviteCode: text("invite_code").notNull().unique(),
  targetReviews: integer("target_reviews").notNull().default(30),
  deadline: timestamp("deadline"),
  leaderUserId: integer("leader_user_id")
    .notNull()
    .references(() => users.id),
  iconUrl: text("icon_url"),
  webhookUrl: text("webhook_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const circleMembers = pgTable(
  "circle_members",
  {
    id: serial("id").primaryKey(),
    circleId: integer("circle_id")
      .notNull()
      .references(() => circles.id, { onDelete: "cascade" }),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role").notNull().default("member"), // "leader" | "member"
    joinedAt: timestamp("joined_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("circle_members_circle_user_unique").on(
      table.circleId,
      table.userId,
    ),
  ],
);

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  circleId: integer("circle_id").references(() => circles.id, {
    onDelete: "cascade",
  }),
  title: text("title").notNull(),
  body: text("body").notNull(),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});