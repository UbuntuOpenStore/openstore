// SPDX-License-Identifier: AGPL-3.0-or-later
import type { AppManageData } from "@/lib/schema";
import { useCallback, useState } from "preact/hooks";
import SvgSpinner from "../icons/Spinner";
import SvgCheck from "../icons/Check";
import SvgClose from "../icons/Close";
import { cn, getClientApiKey, getRelativeLocaleUrl } from "@/lib/utils";
import SvgSave from "../icons/Save";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import SvgInfo from "../icons/Info";
import SvgExternalLink from "../icons/ExternalLink";
import { apiUrl } from "@/lib/api-url";

type RevisionFormProps = {
  app: AppManageData;
  currentLocale: string | undefined;
  messages: {
    appstreamMetainfo: string;
    appstreamDocs: string;
    appstreamDescription: string;
    clickFiles: string;
    multipleFilesDescription: string;
    changelog: string;
    upload: string;
    return: string;
    unknownError: string;
    networkError: string;
    uploadAborted: string;
  };
};

type UploadError = {
  message: string;
  reasons?: string[];
};

type FileState = {
  name: string;
  progress: number;
  error?: UploadError;
  success: boolean;
};

function uploadFile(
  url: string,
  fileUploadData: FormData,
  progressCallback: (progress: number) => void,
  errorMessages: { unknownError?: string; networkError?: string; uploadAborted?: string }
) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) {
        const progress = Math.round((event.loaded / event.total) * 100);
        progressCallback(progress);
      }
    });

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status <= 299) {
        resolve();
      } else {
        let errorBody: Record<string, unknown> = {};
        try {
          errorBody = JSON.parse(xhr.responseText);
        } catch (e) {}

        const message = errorBody && typeof errorBody.message === "string" ? errorBody.message : errorMessages.unknownError;

        const data = errorBody?.data as Record<string, unknown> | undefined;
        const reasons = Array.isArray(data?.reasons) ? (data.reasons as string[]) : undefined;

        reject({ message, reasons });
      }
    });

    xhr.addEventListener("error", () => reject({ message: errorMessages.networkError }));
    xhr.addEventListener("abort", () => reject({ message: errorMessages.uploadAborted }));

    xhr.open("POST", url);
    xhr.send(fileUploadData);
  });
}

const RevisionForm = ({ app, currentLocale, messages }: RevisionFormProps) => {
  const [processing, setProcessing] = useState(false);
  const [files, setFiles] = useState<FileState[]>([]);

  const save = useCallback(
    async (e: Event) => {
      e.preventDefault();
      const form = e.currentTarget as HTMLFormElement;
      if (form.reportValidity()) {
        setProcessing(true);

        const formData = new FormData(form);
        const changelog = formData.get("changelog");
        const formFiles = formData.getAll("files") as File[];

        setFiles(
          formFiles.map((formFile) => ({
            name: formFile.name,
            progress: 0,
            success: false,
          }))
        );

        const url = apiUrl(`api/v4/manage/${app.id}/revision?apikey=${getClientApiKey()}`);
        let uploadedChangelog = false;
        for (const formFile of formFiles) {
          const fileUploadData = new FormData();
          fileUploadData.append("file", formFile, formFile.name);
          if (!uploadedChangelog && changelog) {
            fileUploadData.append("changelog", changelog);
            uploadedChangelog = true;
          }

          await uploadFile(
            url,
            fileUploadData,
            (progress) => {
              setFiles((files) => {
                return files.map((file) => {
                  if (file.name === formFile.name) {
                    return { ...file, progress };
                  }

                  return file;
                });
              });
            },
            {
              unknownError: messages.unknownError,
              networkError: messages.networkError,
              uploadAborted: messages.uploadAborted,
            }
          )
            .then(() => {
              setFiles((files) => {
                return files.map((file) => {
                  if (file.name === formFile.name) {
                    return { ...file, success: true };
                  }

                  return file;
                });
              });
            })
            .catch((error: UploadError) => {
              setFiles((files) => {
                return files.map((file) => {
                  if (file.name === formFile.name) {
                    return { ...file, error };
                  }

                  return file;
                });
              });
            });
        }
      }
    },
    [app.id, messages]
  );

  const showForm = !app.locked && (!app.admin_message || app.admin_message_acknowledged);

  if (processing) {
    const allFinished = files.every((file) => file.success || file.error);

    return (
      <section class="section space-y-4 h-full">
        {files.map((file) => (
          <div
            class={cn(
              "border-2 rounded flex px-6 py-4 gap-4",
              file.progress === 0 && "bg-gray-400 border-gray-500",
              file.progress > 0 && !file.success && !file.error && "bg-blue-400 border-blue-500",
              file.success && "bg-green-400 border-green-500",
              file.error && "bg-red-400 border-red-500"
            )}
          >
            {file.progress === 0 && <SvgSave class="rotate-180" />}
            {file.progress > 0 && !file.success && !file.error && <SvgSpinner class="animate-spin text-blue-600" />}
            {file.success && <SvgCheck class="text-green-600" />}
            {file.error && <SvgClose class="text-red-600" />}

            <div>
              <p>{file.name}</p>
              {file.progress > 0 && !file.success && !file.error && <p>{file.progress}%</p>}
              {file.error && (
                <>
                  <p>{file.error.message}</p>
                  {file.error.reasons && file.error.reasons.length > 0 && (
                    <ul class="list-disc list-inside mt-1 text-sm">
                      {file.error.reasons.map((reason) => (
                        <li>{reason}</li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          </div>
        ))}

        {allFinished && (
          <button class="btn bg-ubuntu-orange text-white font-bold cursor-pointer" onClick={() => setProcessing(false)}>
            {messages.return}
          </button>
        )}
      </section>
    );
  }

  return (
    <form class="space-y-4 h-full" onSubmit={save}>
      {app.admin_message && !app.admin_message_acknowledged && (
        <section class="section">
          <Alert variant={app.locked ? "destructive" : "warning"} class="flex gap-4">
            <div class="w-full">
              <AlertTitle>{app.locked ? "App locked" : "Message from the OpenStore admins"}</AlertTitle>
              <AlertDescription>
                <p class="whitespace-pre-wrap">{app.admin_message}</p>

                {app.locked && (
                  <p class="mt-2 font-medium">
                    This app has been locked. If you would like to appeal this decision, please contact the OpenStore admins on{" "}
                    <a href="/telegram" class="text-ubuntu-orange">
                      Telegram
                    </a>
                  </p>
                )}

                {!app.locked && (
                  <p class="mt-2 font-medium">
                    You must acknowledge this message before uploading a new revision. You can acknowledge it on the{" "}
                    <a href={getRelativeLocaleUrl(currentLocale, `/manage/${app.id}/`)} class="underline">
                      manage page
                    </a>
                    .
                  </p>
                )}
              </AlertDescription>
            </div>
          </Alert>
        </section>
      )}

      {showForm && (
        <>
          <section class="section space-y-4">
            <Alert class="flex gap-4" variant="info">
              <div>
                <SvgInfo class="text-blue-600" />
              </div>

              <div>
                <AlertTitle>{messages.appstreamMetainfo}</AlertTitle>
                <AlertDescription>
                  <p>{messages.appstreamDescription}</p>
                  <p>
                    <a
                      href="https://www.freedesktop.org/software/appstream/docs/chap-CatalogData.html"
                      target="_blank"
                      rel="noopener"
                      class="text-blue-600 underline"
                    >
                      {messages.appstreamDocs}
                    </a>
                    <a
                      href="https://www.freedesktop.org/software/appstream/docs/chap-CatalogData.html"
                      target="_blank"
                      rel="noopener"
                      class="ml-1"
                    >
                      <SvgExternalLink class="inline text-blue-600" />
                    </a>
                  </p>
                </AlertDescription>
              </div>
            </Alert>
          </section>

          <div class="w-full h-[1px] bg-ubuntu-gradient rounded-full mx-auto max-w-6xl"></div>

          <section class="section space-y-4">
            <div class="form-group">
              <label for="files" class="form-label">
                {messages.clickFiles}
              </label>
              <div class="w-full">
                <input
                  type="file"
                  id="files"
                  name="files"
                  accept=".click"
                  required
                  multiple
                  class="w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-gray-50 file:text-gray-700 hover:file:bg-gray-100 file:cursor-pointer border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            <p class="text-xs text-gray-500 text-right">{messages.multipleFilesDescription}</p>
          </section>

          <div class="w-full h-[1px] bg-ubuntu-gradient rounded-full mx-auto max-w-6xl"></div>

          <section class="section space-y-4">
            <div class="form-group">
              <label for="changelog" class="form-label">
                {messages.changelog}
              </label>
              <textarea id="changelog" name="changelog" class="form-input" rows={4}></textarea>
            </div>
          </section>

          <div class="w-full h-[1px] bg-ubuntu-gradient rounded-full mx-auto max-w-6xl"></div>

          <section class="section flex gap-4 items-center">
            <button type="submit" class="btn bg-ubuntu-orange text-white font-bold cursor-pointer">
              {messages.upload}
            </button>
          </section>
        </>
      )}
    </form>
  );
};

export default RevisionForm;
