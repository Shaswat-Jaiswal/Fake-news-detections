import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
    {
        firstName: {type: String, required: true},
        lastName: {type: String, required: true},
    
    email: {
        type: String,
        required: true,
         unique: true,
        match: /^\S+@\S+\.\S+$/,
    },

    username: {
      type: String,
      required: true,
      unique: true,   // 👈 यह username को unique बनाएगा
      trim: true
    },

    password: { 
        type: String,
        required: true,
    },
    resetToken: String,
    },
    { timestamps: true}
);

// 🔐 PASSWORD HASHING (before save)
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});


// 🔑 PASSWORD COMPARE METHOD (login ke liye)
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};


export const User = mongoose.model("User", userSchema);

