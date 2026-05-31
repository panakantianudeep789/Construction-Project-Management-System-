"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProjectAIAnalytics = void 0;
const models_1 = require("../models");
const getProjectAIAnalytics = async (req, res) => {
    try {
        const { id } = req.params;
        const project = await models_1.Project.findByPk(id, {
            include: [
                { model: models_1.Task, as: 'tasks', include: [{ model: models_1.Employee, as: 'assignee' }] },
                { model: models_1.Employee, as: 'employees' },
                { model: models_1.ProgressUpdate, as: 'progressLogs', order: [['createdAt', 'DESC']], limit: 1 },
            ],
        });
        if (!project) {
            return res.status(404).json({ error: 'Project not found.' });
        }
        const tasks = project.tasks || [];
        const employees = project.employees || [];
        const latestProgress = project.progressLogs && project.progressLogs[0];
        const today = new Date();
        const start = new Date(project.startDate);
        const end = new Date(project.endDate);
        // 1. Calculate Elapsed Time %
        const totalDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
        const elapsedDays = Math.max(0, Math.round((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
        const elapsedPct = Math.min(100, Math.round((elapsedDays / totalDays) * 100));
        // 2. Task metrics
        const totalTasksCount = tasks.length;
        const completedTasksCount = tasks.filter((t) => t.status === 'Completed').length;
        const pendingTasksCount = totalTasksCount - completedTasksCount;
        const criticalTasksCount = tasks.filter((t) => t.priority === 'Critical' && t.status !== 'Completed').length;
        const highTasksCount = tasks.filter((t) => t.priority === 'High' && t.status !== 'Completed').length;
        // Check overdue tasks
        const overdueTasks = tasks.filter((t) => {
            if (t.status === 'Completed')
                return false;
            const deadline = new Date(t.deadline);
            return deadline.getTime() < today.getTime();
        });
        // 3. AI Predictive Calculations
        // Project completion velocity: progress percent achieved per day elapsed
        const progressVal = project.progress;
        const dailyVelocity = elapsedDays > 0 ? progressVal / elapsedDays : 0;
        let predictedCompletionDate = new Date(project.endDate);
        let delayDays = 0;
        if (progressVal === 100) {
            predictedCompletionDate = new Date(project.updatedAt || today);
        }
        else if (progressVal > 0 && dailyVelocity > 0) {
            const remainingProgress = 100 - progressVal;
            const remainingDaysEstimated = Math.round(remainingProgress / dailyVelocity);
            predictedCompletionDate = new Date(today.getTime() + remainingDaysEstimated * (1000 * 60 * 60 * 24));
            const delayMs = predictedCompletionDate.getTime() - end.getTime();
            if (delayMs > 0) {
                delayDays = Math.round(delayMs / (1000 * 60 * 60 * 24));
            }
        }
        else {
            // 0 progress or no elapsed time yet
            predictedCompletionDate = new Date(end.getTime() + 15 * 24 * 60 * 60 * 1000); // 15-day baseline planning offset
            delayDays = 15;
        }
        // 4. Calculate Risk Assessment Score (0-100)
        // Risk formula weights:
        // - Progress lag behind elapsed time (40%)
        // - Critical/High pending overdue tasks ratio (30%)
        // - Deadline status proximity (30%)
        let lagPenalty = 0;
        if (elapsedPct > progressVal && progressVal < 100) {
            lagPenalty = (elapsedPct - progressVal) * 1.5; // weight multiplier
        }
        lagPenalty = Math.min(40, lagPenalty);
        let overduePenalty = 0;
        if (overdueTasks.length > 0) {
            overduePenalty = (overdueTasks.length / Math.max(1, totalTasksCount)) * 50;
            if (criticalTasksCount > 0)
                overduePenalty += 15;
        }
        overduePenalty = Math.min(30, overduePenalty);
        let scheduleProximityPenalty = 0;
        if (progressVal < 90 && today.getTime() > end.getTime()) {
            scheduleProximityPenalty = 30; // already overdue scheduled date
        }
        else if (progressVal < 80 && (end.getTime() - today.getTime()) < 14 * 24 * 60 * 60 * 1000) {
            scheduleProximityPenalty = 20; // within 2 weeks of deadline and progress < 80%
        }
        scheduleProximityPenalty = Math.min(30, scheduleProximityPenalty);
        const riskScore = Math.min(100, Math.round(lagPenalty + overduePenalty + scheduleProximityPenalty));
        // 5. Generate dynamic intelligent recommendations
        const recommendations = [];
        if (riskScore > 60) {
            recommendations.push({
                id: 'REC-101',
                category: 'Resource Allocation',
                severity: 'critical',
                advice: `This project is at HIGH risk (${riskScore}% delay score). Reassign 2 Site Supervisors or Engineers from 'Planning' status projects immediately to reinforce management at "${project.location}".`,
            });
        }
        if (criticalTasksCount > 0) {
            recommendations.push({
                id: 'REC-102',
                category: 'Task Urgency',
                severity: 'high',
                advice: `There are ${criticalTasksCount} CRITICAL priority tasks currently pending. Freeze non-essential activities and concentrate laborers on completing these blockages to unlock further phases.`,
            });
        }
        if (overdueTasks.length > 0) {
            recommendations.push({
                id: 'REC-103',
                category: 'Schedule Recovery',
                severity: 'high',
                advice: `${overdueTasks.length} task(s) are overdue past their deadline. Recommend establishing a 4-hour overtime window for the assigned technicians this week to catch up with schedule backlogs.`,
            });
        }
        // Phase-specific bottlenecks
        if (latestProgress) {
            const { foundationPct, structuralPct, electricalPct, plumbingPct, finishingPct } = latestProgress;
            if (foundationPct < 100 && project.status === 'Foundation') {
                recommendations.push({
                    id: 'REC-104',
                    category: 'Phase Lag',
                    severity: 'medium',
                    advice: 'Foundation curing is at ' + foundationPct + '%. Do not begin structural heavy loadings until concrete compaction tests are certified by the supervising engineer to mitigate long-term structural settling hazards.',
                });
            }
            else if (structuralPct < 100 && foundationPct === 100 && project.status === 'Structural Work') {
                recommendations.push({
                    id: 'REC-105',
                    category: 'Phase Lag',
                    severity: 'high',
                    advice: 'Structural steel erection and framing are lagging (' + structuralPct + '%). Ensure crane operators and structural welders are coordinated. Consider onboarding a secondary framing subcontractor.',
                });
            }
            else if ((electricalPct < 40 || plumbingPct < 40) && structuralPct > 80) {
                recommendations.push({
                    id: 'REC-106',
                    category: 'Phase Coordination',
                    severity: 'medium',
                    advice: `Structural work is near complete (${structuralPct}%), but MEP (Mechanical, Electrical, Plumbing) is lagging (Elec: ${electricalPct}%, Plum: ${plumbingPct}%). Release electrical rough-in permits immediately to avoid dry-walling delays.`,
                });
            }
        }
        if (employees.length < 3 && progressVal < 80) {
            recommendations.push({
                id: 'REC-107',
                category: 'Manpower deficiency',
                severity: 'medium',
                advice: `Only ${employees.length} workers are assigned to this project site. Scale up manpower by adding at least 3 contractors/workers to meet the slated target of ${project.endDate}.`,
            });
        }
        if (recommendations.length === 0) {
            recommendations.push({
                id: 'REC-100',
                category: 'System Check',
                severity: 'low',
                advice: 'Project parameters are operating within safe bounds. Progress velocity matches the linear schedule path. Maintain current staffing levels and prepare for client milestone reviews.',
            });
        }
        // 6. Generate dynamic AI Executive Summary
        const completionFormatted = predictedCompletionDate.toISOString().split('T')[0];
        const riskLevel = riskScore > 70 ? 'CRITICAL' : riskScore > 40 ? 'ELEVATED' : 'STABLE';
        const aiSummary = `### **AI Executive Summary: Project ${project.id}**
The project **"${project.name}"** for client **${project.clientName}** exhibits a **${riskLevel}** risk outlook (Score: **${riskScore}/100**).

* **Progress Velocity**: Current progress is **${progressVal}%** against an elapsed timeframe of **${elapsedPct}%**. The project is currently processing tasks at a velocity rate of **${dailyVelocity.toFixed(2)}% progress/day**.
* **Completion Forecast**: Based on historical task completions and active work velocities, the estimated completion date is projected as **${completionFormatted}** (Scheduled deadline: **${project.endDate}**), resulting in a potential variance of **${delayDays} days**.
* **Resource Bottlenecks**: There are currently **${pendingTasksCount} pending tasks** (${criticalTasksCount} critical, ${highTasksCount} high) across **${employees.length} assigned employees**. 
* **Critical Path Analysis**: Overdue tasks (**${overdueTasks.length} total**) are contributing heavily to current lag. Immediate resource reallocation is advised as detailed in the smart recommendations cards.`;
        res.json({
            analytics: {
                projectId: project.id,
                projectName: project.name,
                progress: progressVal,
                elapsedPct,
                totalTasks: totalTasksCount,
                completedTasks: completedTasksCount,
                pendingTasks: pendingTasksCount,
                criticalTasks: criticalTasksCount,
                overdueTasksCount: overdueTasks.length,
                riskScore,
                riskLevel,
                dailyVelocity,
                scheduledEndDate: project.endDate,
                predictedEndDate: completionFormatted,
                delayDays,
                recommendations,
                aiSummary,
            },
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Error executing AI algorithms.' });
    }
};
exports.getProjectAIAnalytics = getProjectAIAnalytics;
