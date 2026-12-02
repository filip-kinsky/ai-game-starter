---
name: save-checkpoint
description: Create a safe, understandable Git checkpoint before or after an AI-assisted change.
---

# Save a checkpoint

Inspect status and diff first; preserve unrelated user edits. Explain what will be saved and how to return to it. For small verified changes, suggest a meaningful commit; for larger experiments, suggest a branch then incremental commits. Use non-destructive commands and never reset, checkout, clean or overwrite automatically. Confirm tests/status before reporting the checkpoint and explain how to merge a successful experiment.
