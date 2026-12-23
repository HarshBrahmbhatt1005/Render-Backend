import express from "express";
import dotenv from "dotenv";

import Application from "../models/Application.js";

import { isSalesPersonName } from "../utils/salesPersons.js";

const router = express.Router();

// POST - create application
router.post("/", async (req, res) => {
  try {
    if (!isSalesPersonName(req.body.sales)) {
      return res.status(400).json({ error: "Invalid sales person" });
    }
    const newApp = new Application(req.body);
    await newApp.save();
    res.status(201).json({ success: true, data: newApp });
  } catch (err) {
    console.error("âŒ Save Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// GET - fetch all applications
router.get("/", async (req, res) => {
  try {
    const apps = await Application.find().sort({ createdAt: -1 });
    res.json(apps);
  } catch (err) {
    console.error("âŒ Fetch Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// PATCH - update application
router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = req.body;

    if (updatedData.sales !== undefined && !isSalesPersonName(updatedData.sales)) {
      return res.status(400).json({ error: "Invalid sales person" });
    }

    const importantFields = ["consulting", "payout", "expenceAmount", "feesRefundAmount", "remark"];
    const appData = await Application.findById(id);

    if (!appData) {
      return res.status(404).json({ error: "Application not found" });
    }

    let resetStatus = false;
    importantFields.forEach(field => {
      if (updatedData[field] !== undefined && updatedData[field] !== appData[field]) resetStatus = true;
    });
    if (resetStatus) updatedData.approvalStatus = "Pending";

    const updatedApp = await Application.findByIdAndUpdate(
      id,
      updatedData,
      { new: true, runValidators: false }
    );
    res.json(updatedApp);
  } catch (err) {
    console.error("âŒ Update Error:", err);
    res.status(500).json({ error: err.message });
  }
});

// PATCH - update PD status and remark
router.patch("/:id/pd-update", async (req, res) => {
  try {
    const { id } = req.params;
    const { pdStatus } = req.body;

    // Validate at least one field is provided
    if (pdStatus === undefined) {
      return res.status(400).json({
        error: "pdStatus is required"
      });
    }

    const updateData = {};
    if (pdStatus !== undefined) updateData.pdStatus = pdStatus;

    const updatedApp = await Application.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true }
    );

    if (!updatedApp) {
      return res.status(404).json({ error: "Application not found" });
    }

    res.json({
      message: "PD fields updated successfully",
      pdStatus: updatedApp.pdStatus,
      application: updatedApp
    });
  } catch (err) {
    console.error("âŒ PD Update Error:", err);
    res.status(500).json({ error: "PD update failed" });
  }
});

// PATCH - approve
router.patch("/:id/approve", async (req,res) => {
  const { id } = req.params;
  const { password } = req.body;
  if(password !== process.env.APPROVAL_PASSWORD) return res.status(401).json({ error: "Invalid password" });

  try {
    await Application.findByIdAndUpdate(id,{ approvalStatus: "Approved by SB" });
    res.json({ message: "Approved successfully" });
  } catch(err){
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// PATCH - reject
router.patch("/:id/reject", async (req,res) => {
  const { id } = req.params;
  const { password } = req.body;
  if(password !== process.env.APPROVAL_PASSWORD) return res.status(401).json({ error: "Invalid password" });

  try {
    await Application.findByIdAndUpdate(id,{ approvalStatus: "Rejected by SB" });
    res.json({ message: "Rejected successfully" });
  } catch(err){
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// POST - verify admin password for account edit
router.post("/verify-admin", async (req, res) => {
  try {
    const { password } = req.body;
    
    if (!password) {
      return res.status(400).json({ ok: false, error: "Password is required" });
    }

    if (password === process.env.ACCOUNT_EDIT_PASSWORD) {
      return res.json({ ok: true });
    } else {
      return res.json({ ok: false });
    }
  } catch (err) {
    console.error("âŒ Admin Verification Error:", err);
    res.status(500).json({ ok: false, error: "Verification failed" });
  }
});

export default router;



