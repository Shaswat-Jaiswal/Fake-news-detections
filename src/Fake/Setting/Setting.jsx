import React, { useState } from "react";
import "./Setting.css";

export const Setting = () => {

const [theme, setTheme] = useState("dark");

return (

<div className="settings-wrapper">

<div className="settings-sidebar">
<h2>Settings</h2>

<ul>
<li>Profile</li>
<li>Security</li>
<li>Notifications</li>
<li>Appearance</li>
<li>Privacy</li>
<li>AI & Dataset</li>
<li>API Integration</li>
<li className="danger">Danger Zone</li>
</ul>

</div>

<div className="settings-content">

<section className="settings-card">

<h3>Profile Settings</h3>

<input placeholder="Full Name" />
<input placeholder="Email Address" />

<textarea placeholder="Bio"></textarea>

<button className="primary">Save Changes</button>

</section>

<section className="settings-card">

<h3>Security</h3>

<input type="password" placeholder="Current Password"/>
<input type="password" placeholder="New Password"/>

<button className="primary">Update Password</button>

</section>

<section className="settings-card">

<h3>Notifications</h3>

<label>
<input type="checkbox"/> Email Alerts
</label>

<label>
<input type="checkbox"/> Fake News Alerts
</label>

<label>
<input type="checkbox"/> Weekly Reports
</label>

</section>

<section className="settings-card">

<h3>Appearance</h3>

<select
value={theme}
onChange={(e)=>setTheme(e.target.value)}
>

<option value="dark">Dark Mode</option>
<option value="light">Light Mode</option>

</select>

</section>

<section className="settings-card">

<h3>AI Settings</h3>

<label>
Allow submitted news to improve AI model
</label>

<input type="range" min="50" max="95"/>

<p>Confidence threshold</p>

</section>

<section className="settings-card danger-zone">

<h3>Danger Zone</h3>

<button className="delete-btn">
Delete Account
</button>

</section>

</div>

</div>

);
};
