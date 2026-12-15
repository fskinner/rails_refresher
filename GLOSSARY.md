# Study Tracker

A personal app for organizing what the author studies to prepare for a Rails and React job interview.

## Language

**Topic**:
A subject being studied, such as "React hooks" or "ActiveRecord associations". Owned by a **User**, and holds many **Notes**.
_Avoid_: Subject, category, deck

**Note**:
A piece of study content written under a **Topic**, such as an explanation or an interview question with its answer.
_Avoid_: Card, entry, post

**User**:
A person who signs in and owns **Topics** and their **Notes**.
_Avoid_: Account, member

**Session**:
A **User**'s signed-in period on a device. Starts at sign-in or sign-up, ends at sign-out or when the server rejects its token.
_Avoid_: Login
