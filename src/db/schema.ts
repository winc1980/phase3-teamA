import {
  integer,
  pgTable,
  real,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(), 
  name: text("name"),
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
  tags: text("tags").array().notNull().default([]),
  text: text("text").notNull(),
  helpful: integer("helpful").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});