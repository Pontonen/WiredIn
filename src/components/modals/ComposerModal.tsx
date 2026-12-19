"use client";

import React from "react";
import { usePlatform } from "@/context/PlatformContext";
import { Modal } from "@/components/ui/Modal";
import { PostComposer } from "@/components/feed/PostComposer";

export function ComposerModal() {
  const { isComposerOpen, closeComposer, composerDefaultProjectId } =
    usePlatform();

  return (
    <Modal
      open={isComposerOpen}
      onClose={closeComposer}
      title="Nytt inlägg"
      maxWidthClass="max-w-xl"
    >
      <PostComposer
        defaultProjectId={composerDefaultProjectId}
        onSuccess={closeComposer}
        autoFocus
        compact
      />
    </Modal>
  );
}
