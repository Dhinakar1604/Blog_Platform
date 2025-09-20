import mongoose from "mongoose";
import slugify from "slugify";

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, unique: true, index: true },
    content: { type: String, required: true },
    image: { type: String },
    thumbnail: { type: String },

    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    likes: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], default: [] },

    comments: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        text: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
        likes: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], default: [] },
      },
    ],

    categories: { type: [String], default: [] },
    tags: { type: [String], default: [] },

    views: { type: Number, default: 0 },
    viewedBy: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }], default: [] },

    status: { type: String, enum: ["draft", "published"], default: "draft" },
    isDeleted: { type: Boolean, default: false },

    isEdited: { type: Boolean, default: false },
    lastEditedAt: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

blogSchema.pre("save", function (next) {
  if (this.isModified("title")) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
  this.updatedAt = Date.now();
  next();
});

blogSchema.pre("findOneAndUpdate", function (next) {
  this.set({ updatedAt: Date.now() });
  next();
});
blogSchema.virtual("likeCount").get(function () {
  return this.likes.length;
});

blogSchema.virtual("commentCount").get(function () {
  return this.comments.length;
});

blogSchema.virtual("viewCount").get(function () {
  return this.views;
});

blogSchema.pre(/^find/, function (next) {
  this.populate("author", "name email").populate("comments.user", "name email");
  next();
});

export default mongoose.model("Blog", blogSchema);
