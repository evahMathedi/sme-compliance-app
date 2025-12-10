import { useState } from "react";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/providers/AuthProvider";

export function useEvidenceUpload(
  projectId: string,
  onUploadComplete?: () => void
) {
  const [uploading, setUploading] = useState(false);
  const supabase = createSupabaseBrowserClient();
  const { user } = useAuth();

  async function upload(
    file: File,
    context: { obligationId?: string; taskId?: string }
  ) {
    if (!file) return;

    //safety check
    if (!user?.id) {
      toast.error("You must be logged in to upload evidence.");
      return;
    }
    setUploading(true);

    try {
      // 1. Upload to Supabase Storage
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${projectId}/${fileName}`; // Organized by project

      const { error: uploadError } = await supabase.storage
        .from("evidence")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 2. Link Metadata in Database via RPC
      const { error: dbError } = await supabase.rpc("link_evidence", {
        p_project_id: projectId,
        p_file_path: filePath,
        p_file_name: file.name,
        p_file_type: file.type,
        p_file_size: file.size,
        p_obligation_id: context.obligationId || undefined,
        p_task_id: context.taskId || undefined,
        p_uploaded_by: user.id,
      });

      if (dbError) throw dbError;

      toast.success("Evidence uploaded");
      if (onUploadComplete) onUploadComplete();
    } catch (err) {
      console.error(err);
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return { upload, uploading };
}
