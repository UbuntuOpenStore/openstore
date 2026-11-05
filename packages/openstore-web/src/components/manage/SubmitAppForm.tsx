// SPDX-License-Identifier: AGPL-3.0-or-later
import { useCallback, useState } from "preact/hooks";
import SvgSpinner from "../icons/Spinner";
import SvgCheck from "../icons/Check";
import SvgClose from "../icons/Close";
import { getClientApiKey, getRelativeLocaleUrl } from "@/lib/utils";
import { LICENSES } from "@/lib/constants";
import { apiUrl } from "@/lib/api-url";
import { AiUse } from "@/lib/schema";

const SubmitAppForm = ({
  currentLocale,
  messages,
}: {
  currentLocale: string | undefined;
  messages: {
    appName: string;
    appNameDescription: string;
    appTitle: string;
    license: string;
    sourceUrl: string;
    submitApp: string;
    save: string;
    failedToUpdateApp: string;
    mustBeLoggedIn: string;
    unknownError: string;
    aiUse: string;
    aiUseContains: string;
    aiUseDoesNotContain: string;
  };
}) => {
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [license, setLicense] = useState("");
  const requiresSource = license !== "" && license.toLowerCase() !== "proprietary";

  const [initialValues] = useState(() => {
    const params = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);

    return {
      id: params.get("appId") ?? "",
      name: params.get("name") ?? "",
    };
  });

  const apikey = getClientApiKey();
  const save = useCallback(async (e: Event) => {
    e.preventDefault();
    const form = e.currentTarget as HTMLFormElement;
    if (form.reportValidity()) {
      setSaving(true);
      setSuccess(false);
      setError("");

      const formData = new FormData(form);
      const response = await fetch(apiUrl(`api/v4/manage/?apikey=${apikey}`), {
        method: "POST",
        body: JSON.stringify({
          id: formData.get("id"),
          name: formData.get("name"),
          license: formData.get("license"),
          source: formData.get("source"),
          ai_use: formData.get("ai_use"),
        }),
        headers: {
          "Content-Type": "application/json",
          "X-Source": "openstore-web-next",
        },
      });

      if (response.ok) {
        setSuccess(true);

        location.pathname = getRelativeLocaleUrl(currentLocale, `/manage/${formData.get("id")}/`);
      } else {
        const errorBody = await response.json();
        let message = messages.unknownError;
        if (errorBody && typeof errorBody.message === "string") {
          message = errorBody.message;
        }

        setError(message);
      }

      setSaving(false);
    }
  }, []);

  if (!apikey) {
    return (
      <p>
        <a href={getRelativeLocaleUrl(currentLocale, "/login/")} class="underline">
          {messages.mustBeLoggedIn}
        </a>
      </p>
    );
  }

  return (
    <form class="space-y-4" onSubmit={save}>
      <h2 class="text-2xl">{messages.submitApp}</h2>

      <section class="section space-y-4">
        <div class="form-group">
          <label for="id" class="form-label">
            {messages.appName}
          </label>
          <input id="id" name="id" type="text" required class="form-input" defaultValue={initialValues.id} />
        </div>

        <div class="flex flex-row-reverse">
          <p class="text-xs text-gray-500 md:text-right md:max-w-3/4">{messages.appNameDescription}</p>
        </div>

        <div class="form-group">
          <label for="name" class="form-label">
            {messages.appTitle}
          </label>
          <input id="name" name="name" type="text" required class="form-input" defaultValue={initialValues.name} />
        </div>

        <div class="form-group">
          <label for="license" class="form-label">
            {messages.license}
          </label>
          <select
            id="license"
            name="license"
            class="form-input"
            required
            value={license}
            onChange={(e) => setLicense((e.currentTarget as HTMLSelectElement).value)}
          >
            <option value="" disabled></option>
            {LICENSES.map((licenseOption) => (
              <option key={licenseOption} value={licenseOption}>
                {licenseOption}
              </option>
            ))}
          </select>
        </div>

        <div class="form-group">
          <label for="source" class="form-label">
            {messages.sourceUrl}
          </label>
          <input id="source" name="source" type="url" required={requiresSource} class="form-input" />
        </div>

        <div class="form-group">
          <label for="ai_use" class="form-label">
            {messages.aiUse}
          </label>
          <select id="ai_use" name="ai_use" required class="form-input" defaultValue="">
            <option value="" disabled>
              {messages.aiUse}
            </option>
            <option value={AiUse.CONTAINS}>{messages.aiUseContains}</option>
            <option value={AiUse.DOES_NOT_CONTAIN}>{messages.aiUseDoesNotContain}</option>
          </select>
        </div>
      </section>

      <div class="w-full h-[1px] bg-ubuntu-gradient rounded-full mx-auto max-w-6xl"></div>

      <section class="section flex gap-4 items-center">
        <button type="submit" class="btn bg-ubuntu-orange text-white font-bold cursor-pointer" disabled={saving}>
          {messages.save}
          {saving && <SvgSpinner class="animate-spin ml-2" />}
        </button>

        {success && <SvgCheck class="text-green-500" />}

        {error && (
          <>
            <div class="bg-red-400 border-2 border-red-500 rounded flex px-6 py-4 gap-4">
              <SvgClose class="text-red-600" />
              <div>
                {messages.failedToUpdateApp}
                <p>{error}</p>
              </div>
            </div>
          </>
        )}
      </section>
    </form>
  );
};

export default SubmitAppForm;
