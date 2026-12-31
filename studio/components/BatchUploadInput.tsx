import { UploadIcon } from "@sanity/icons/Upload";
import { Button, Stack } from "@sanity/ui";
import { useToast } from "@sanity/ui/toast";
import { type ChangeEvent, useRef, useState } from "react";
import { type ArrayOfObjectsInputProps, insert, setIfMissing, useClient } from "sanity";
import { toUploadable } from "./toUploadable";

const BATCH = 5;

type Progress = { done: number; total: number };

export function BatchUploadInput(props: ArrayOfObjectsInputProps) {
  const { onChange, readOnly, renderDefault, schemaType } = props;
  const takesFilms = schemaType.of.some(({ name }) => name === "film");
  const client = useClient({ apiVersion: "2025-02-19" });
  const toast = useToast();
  const picker = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<Progress | null>(null);

  const upload = async (chosen: File) => {
    const file = await toUploadable(chosen);
    const film = file.type.startsWith("video/");
    const asset = await client.assets.upload(film ? "file" : "image", file, { filename: file.name });
    return {
      _type: film ? "film" : "photo",
      _key: crypto.randomUUID(),
      asset: { _type: "reference", _ref: asset._id },
    };
  };

  const uploadAll = async (files: File[]) => {
    const refused: string[] = [];
    setProgress({ done: 0, total: files.length });
    onChange(setIfMissing([]));
    for (let start = 0; start < files.length; start += BATCH) {
      const batch = files.slice(start, start + BATCH);
      const results = await Promise.allSettled(batch.map(upload));
      const items = results.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []));
      results.forEach((result, index) => {
        if (result.status === "rejected") refused.push(batch[index].name);
      });
      if (items.length > 0) onChange(insert(items, "after", [-1]));
      setProgress({ done: Math.min(start + BATCH, files.length), total: files.length });
    }
    setProgress(null);
    if (refused.length === 0) {
      toast.push({ status: "success", title: files.length === 1 ? "1 file added" : `${files.length} files added` });
      return;
    }
    toast.push({
      status: "error",
      duration: 20000,
      title: `${refused.length} of ${files.length} did not upload`,
      description: refused.join(", "),
    });
  };

  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.currentTarget.files ?? [])];
    event.currentTarget.value = "";
    if (files.length > 0) void uploadAll(files);
  };

  return (
    <Stack gap={3}>
      <Button
        icon={UploadIcon}
        mode="ghost"
        tone="primary"
        text={progress ? `Uploading ${progress.done} of ${progress.total}` : takesFilms ? "Upload photos and videos" : "Upload photos"}
        loading={progress !== null}
        disabled={readOnly || progress !== null}
        onClick={() => picker.current?.click()}
      />
      <input ref={picker} type="file" multiple accept={takesFilms ? "image/*,.heic,.heif,video/*" : "image/*,.heic,.heif"} hidden onChange={choose} />
      {renderDefault(props)}
    </Stack>
  );
}
