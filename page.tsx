"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-browser";
import { PLANS } from "@/lib/plans";
import type { User } from "@supabase/supabase-js";

type Profile = { full_name: string | null; role: string; device_brand?: string | null; device_model?: string | null; device_name?: string | null };
type AccessKey = { id: string; key_code: string; plan_name: string; status: string; expires_at: string | null; created_at: string };
type Referral = { id: string; code: string; active: boolean; max_uses: number | null; uses: number };

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [referral, setReferral] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("1 Day");
  const [prefix, setPrefix] = useState("TOXIC");
  const [recipient, setRecipient] = useState("");
  const [keys, setKeys] = useState<AccessKey[]>([]);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [newReferral, setNewReferral] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) loadDashboard();
  }, [user]);

  async function loadDashboard() {
    if (!user) return;
    const { data: p } = await supabase.from("profiles").select("full_name,role,device_brand,device_model,device_name").eq("id", user.id).maybeSingle();
    setProfile(p as Profile | null);
    const { data: k } = await supabase.from("access_keys").select("id,key_code,plan_name,status,expires_at,created_at").order("created_at", { ascending: false });
    setKeys((k ?? []) as AccessKey[]);
    if (p?.role === "owner") {
      const { data: r } = await supabase.from("referral_codes").select("id,code,active,max_uses,uses").order("created_at", { ascending: false });
      setReferrals((r ?? []) as Referral[]);
    }
  }

  async function authAction() {
    setBusy(true); setMessage("");
    try {
      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email, password,
          options: { data: { full_name: fullName, referral_code: referral.trim() || null } }
        });
        if (error) throw error;
        if (data.session) setUser(data.user);
        setMessage("Registration request submitted. If email confirmation is enabled, confirm your email before logging in.");
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setUser(data.user);
        setMessage("Login successful.");
      }
    } catch (e) { setMessage(e instanceof Error ? e.message : "Something went wrong."); }
    finally { setBusy(false); }
  }

  async function authFetch(path: string, body: unknown) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) throw new Error("Please log in again.");
    const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Request failed.");
    return json;
  }

  async function requestKey() {
    setBusy(true); setMessage("");
    try {
      await authFetch("/api/key-requests", { planName: selectedPlan, prefix });
      setMessage("Key request submitted. Owner approval is required before activation.");
    } catch (e) { setMessage(e instanceof Error ? e.message : "Request failed."); }
    finally { setBusy(false); }
  }

  async function createOwnerKey() {
    setBusy(true); setMessage("");
    try {
      await authFetch("/api/admin/keys", { planName: selectedPlan, prefix, recipientEmail: recipient });
      setMessage("Key created and assigned to the user.");
      await loadDashboard();
    } catch (e) { setMessage(e instanceof Error ? e.message : "Owner action failed."); }
    finally { setBusy(false); }
  }

  async function createReferral() {
    setBusy(true); setMessage("");
    try {
      await authFetch("/api/admin/referrals", { code: newReferral });
      setNewReferral("");
      setMessage("Referral code created.");
      await loadDashboard();
    } catch (e) { setMessage(e instanceof Error ? e.message : "Referral creation failed."); }
    finally { setBusy(false); }
  }

  async function toggleKey(key: AccessKey) {
    setBusy(true);
    try {
      await authFetch("/api/admin/key-status", { keyId: key.id, status: key.status === "blocked" ? "active" : "blocked" });
      await loadDashboard();
      setMessage("Key status updated.");
    } catch (e) { setMessage(e instanceof Error ? e.message : "Could not update key."); }
    finally { setBusy(false); }
  }

  async function signOut() { await supabase.auth.signOut(); setUser(null); setProfile(null); setKeys([]); }

  if (!user) return (
    <main className="shell">
      <section className="brand"><div className="logo">☣ TOXIC PREMIUM</div><p>PREMIUM ACCESS PANEL</p></section>
      <section className="panel auth">
        <div className="tabs"><button className={mode === "login" ? "tab active" : "tab"} onClick={() => setMode("login")}>LOGIN</button><button className={mode === "register" ? "tab active" : "tab"} onClick={() => setMode("register")}>REGISTER</button></div>
        <h1>{mode === "login" ? "Welcome Back" : "Create Account"}</h1>
        {mode === "register" && <label>Full Name<input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your full name" /></label>}
        <label>Email Address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
        <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" /></label>
        {mode === "register" && <label>Referral Code (optional)<input value={referral} onChange={e => setReferral(e.target.value)} placeholder="Enter owner referral code" /></label>}
        <button className="primary" disabled={busy || !email || password.length < 8 || (mode === "register" && !fullName.trim())} onClick={authAction}>{busy ? "PLEASE WAIT..." : mode === "login" ? "LOGIN" : "REGISTER"}</button>
        <p className="hint">Referral codes are issued by the owner only.</p>
        {message && <p className="message">{message}</p>}
      </section>
    </main>
  );

  const isOwner = profile?.role === "owner";
  return (
    <main className="shell wide">
      <section className="brand"><div className="logo">☣ TOXIC PREMIUM</div><p>{isOwner ? "OWNER CONTROL PANEL" : "USER DASHBOARD"}</p><button className="logout" onClick={signOut}>LOG OUT</button></section>
      <section className="panel">
        <div className="success">✓ ACCOUNT LOGGED IN</div>
        <h1>{isOwner ? "Owner Dashboard" : `Welcome, ${profile?.full_name || user.email}`}</h1>
        <div className="device box">
          <h2>DEVICE DETAILS</h2>
          <div className="detail"><span>Device Brand</span><b>{profile?.device_brand || "Pending app integration"}</b></div>
          <div className="detail"><span>Device Model</span><b>{profile?.device_model || "Pending app integration"}</b></div>
          <div className="detail"><span>Device Name</span><b>{profile?.device_name || "Pending app integration"}</b></div>
        </div>
        <h2>PRICE LIST</h2>
        <div className="price-list"><div className="price-head"><b>PLAN</b><b>INR / USD</b></div>
          {PLANS.map(p => <div className="price-row" key={p.name}><b>{p.name}</b><div><strong>{p.inr}</strong><small>{p.usd}</small></div></div>)}
        </div>
        <div className="box">
          <h2>{isOwner ? "OWNER KEY GENERATOR" : "CUSTOM KEY REQUEST"}</h2>
          <label>Key Prefix<input value={prefix} onChange={e => setPrefix(e.target.value)} maxLength={16} placeholder="TOXIC" /></label>
          <label>Select Plan<select value={selectedPlan} onChange={e => setSelectedPlan(e.target.value)}>{PLANS.map(p => <option key={p.name}>{p.name}</option>)}</select></label>
          {isOwner ? <><label>Assign to User Email<input type="email" value={recipient} onChange={e => setRecipient(e.target.value)} placeholder="user@example.com" /></label><button className="primary" disabled={busy || !recipient.includes("@")} onClick={createOwnerKey}>GENERATE & ASSIGN KEY</button></> :
            <><button className="primary" disabled={busy} onClick={requestKey}>REQUEST CUSTOM KEY</button><p className="hint">Your custom key request goes to the owner for approval.</p></>}
        </div>
        {isOwner && <div className="box">
          <h2>OWNER REFERRAL MANAGER</h2>
          <label>Create Referral Code<input value={newReferral} onChange={e => setNewReferral(e.target.value)} placeholder="YOUR-CUSTOM-CODE" /></label>
          <button className="secondary" disabled={busy || !newReferral.trim()} onClick={createReferral}>CREATE REFERRAL</button>
          {referrals.map(r => <div className="detail" key={r.id}><b>{r.code}</b><span>{r.active ? "Active" : "Inactive"} · {r.uses} uses</span></div>)}
        </div>}
        <div className="box">
          <h2>{isOwner ? "ALL ACCESS KEYS" : "MY ACCESS KEYS"}</h2>
          {keys.length === 0 ? <p className="hint">No keys available yet.</p> : keys.map(k => <div className="key-row" key={k.id}><div><b>{k.key_code}</b><small>{k.plan_name} · {k.status} · {k.expires_at ? new Date(k.expires_at).toLocaleString() : "No expiry set"}</small></div>{isOwner && <button className="mini" onClick={() => toggleKey(k)}>{k.status === "blocked" ? "UNBLOCK" : "BLOCK"}</button>}</div>)}
        </div>
        <p className="hint">USD values are approximate. Payments are not connected in this starter build; paid plans require owner/payment confirmation.</p>
        {message && <p className="message">{message}</p>}
      </section>
    </main>
  );
}
