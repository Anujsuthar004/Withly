"use client";

import { useActionState } from "react";
import { changeInterest } from "@/app/workspace/actions";
import styles from "./interest.module.css";

const options = {
  activity: ["Work","Study","Coffee"],
  days: ["Any day","Weekdays","Weekends"],
  slot: ["Any time","Morning","Afternoon","Evening"],
};
type Preference = Record<keyof typeof options | "locality", string>;

export function InterestForm({ current, disabled }: { current?: Preference | null; disabled: boolean }) {
  const [status, action, pending] = useActionState(async (_: string, form: FormData) => {
    try { return (await changeInterest(form)).message; }
    catch { return "Could not update. Please try again."; }
  }, "");
  return <form className={styles.form} action={action}>
    <fieldset disabled={pending || disabled} key={JSON.stringify(current)}>
      <label>Locality or town only
        <input name="area" required minLength={2} maxLength={60} defaultValue={current?.locality}
          placeholder="e.g. Kharghar" autoComplete="off" />
      </label>
      {(Object.keys(options) as (keyof typeof options)[]).map(name =>
        <label key={name}>{({ activity: "Activity", days: "Days", slot: "Time of day" })[name]}
          <select name={name} defaultValue={current?.[name]}>
            {options[name].map(value => <option key={value}>{value}</option>)}
          </select>
        </label>)}
      <button className="primary-button" name="action" value="save">{current ? "Update interest" : "Save interest"}</button>
      {current && <button className="ghost-button" formNoValidate name="action" value="withdraw">Withdraw interest</button>}
    </fieldset>
    <p role="status">{disabled ? "Preview only. Saving is disabled." : pending ? "Updating…" : status}</p>
  </form>;
}
