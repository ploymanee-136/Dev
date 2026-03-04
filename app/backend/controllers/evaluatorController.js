const db = require("../db/knex")
const path = require("path")

// -----------------------------------------------------------------------
// 1. ดึงรายชื่อ Assignments (Dashboard) ✅ FIX STATUS LOGIC
// -----------------------------------------------------------------------
exports.getMyAssignments = async (req, res) => {
  try {
    const evaluatorId = req.user.id

    const assignments = await db("assignments")
      .join("users as u", "assignments.evaluatee_id", "u.id")
      .leftJoin("departments as d", "assignments.dept_id", "d.id")
      .join("evaluation_periods as p", "assignments.period_id", "p.id")
      .where("assignments.evaluator_id", evaluatorId)
      .select(
        "assignments.id",
        "assignments.period_id",
        "assignments.evaluatee_id",
        "u.name_th as evaluatee_name",
        "u.role as position",
        "d.name_th as department",
        "p.name_th as period_name"
      )

    // 🔥 ดึง status มาด้วย (แทน count อย่างเดียว)
    const results = await db("evaluation_results")
      .select("period_id", "evaluatee_id", "status")
      .where("evaluator_id", evaluatorId)

    const assignmentsWithStatus = assignments.map(a => {
      const rows = results.filter(
        r =>
          r.period_id === a.period_id &&
          r.evaluatee_id === a.evaluatee_id
      )

      let status = "pending"
      let progress = 0

      if (rows.length > 0) {
        const hasCompleted = rows.some(r => r.status === "completed")
        status = hasCompleted ? "completed" : "in_progress"
        progress = hasCompleted ? 100 : 50
      }

      return {
        ...a,
        evaluatee_image: null,
        status,
        progress
      }
    })

    res.json(assignmentsWithStatus)
  } catch (err) {
    console.error("Get Assignments Error:", err)
    res.status(500).json({ error: err.message })
  }
}

// -----------------------------------------------------------------------
// 2. ดึงแบบฟอร์ม + คะแนนเดิม + ไฟล์แนบ (ถูกแล้ว)
// -----------------------------------------------------------------------
exports.getAssessmentForm = async (req, res) => {
  try {
    const { id } = req.params
    const evaluatorId = req.user.id

    const assignment = await db("assignments")
      .join("users as u", "assignments.evaluatee_id", "u.id")
      .leftJoin("departments as d", "assignments.dept_id", "d.id")
      .join("evaluation_periods as p", "assignments.period_id", "p.id")
      .where({
        "assignments.id": id,
        "assignments.evaluator_id": evaluatorId
      })
      .select(
        "assignments.id",
        "assignments.period_id",
        "assignments.evaluatee_id",
        "u.name_th as evaluatee",
        "u.role as position",
        "d.name_th as department",
        "p.name_th as period_name"
      )
      .first()

    if (!assignment) {
      return res.status(403).json({ message: "ไม่พบรายการ หรือไม่มีสิทธิ์เข้าถึง" })
    }

    const topics = await db("evaluation_topics").where("active", 1).orderBy("id")
    const indicators = await db("indicators").where("active", 1).orderBy("id")

    const existingResults = await db("evaluation_results").where({
      period_id: assignment.period_id,
      evaluatee_id: assignment.evaluatee_id,
      evaluator_id: evaluatorId
    })

    const submittedFiles = await db("attachments")
      .where("period_id", assignment.period_id)
      .andWhere("evaluatee_id", assignment.evaluatee_id)

    const form_data = topics.map(topic => ({
      id: topic.id,
      code: topic.code,
      title: topic.title_th,
      description: topic.description,
      indicators: indicators
        .filter(ind => ind.topic_id === topic.id)
        .map(ind => {
          const result = existingResults.find(r => r.indicator_id === ind.id)

          const files = submittedFiles
            .filter(f => f.indicator_id === ind.id)
            .map(f => ({
              id: f.id,
              name: f.file_name,
              url: `http://localhost:7000/uploads/${path.basename(f.storage_path)}`,
              type: f.mime_type.includes("image") ? "image" : "pdf"
            }))

          return {
            id: ind.id,
            code: ind.code,
            name: ind.name_th,
            desc: ind.description,
            type: ind.type,
            score: result ? result.score : null,
            yes_no_val: result ? result.value_yes_no : null,
            note: result ? result.notes : "",
            files
          }
        })
    }))

    res.json({ assignment_info: assignment, form_data })
  } catch (err) {
    console.error("Get Form Error:", err)
    res.status(500).json({ error: err.message })
  }
}

// -----------------------------------------------------------------------
// 3. บันทึกผล (Submit) ✅ ถูกแล้ว
// -----------------------------------------------------------------------
exports.submitEvaluation = async (req, res) => {
  const trx = await db.transaction()
  try {
    const { assignment_id, results } = req.body
    const evaluatorId = req.user.id

    const assignment = await trx("assignments")
      .where("id", assignment_id)
      .first()

    if (!assignment) {
      await trx.rollback()
      return res.status(404).json({ error: "ไม่พบรายการประเมิน" })
    }

    const indicators = await trx("indicators").select("id", "topic_id")
    let savedCount = 0

    for (const item of results) {
      if (item.score === null && !item.notes) continue

      const ind = indicators.find(i => i.id === Number(item.indicator_id))
      if (!ind) continue

      const whereCond = {
        period_id: assignment.period_id,
        evaluatee_id: assignment.evaluatee_id,
        evaluator_id: evaluatorId,
        indicator_id: item.indicator_id
      }

      const payload = {
        score: item.score !== null ? Number(item.score) : null,
        notes: item.notes || "",
        status: "completed",
        updated_at: new Date()
      }

      const existing = await trx("evaluation_results")
        .where(whereCond)
        .first()

      if (existing) {
        await trx("evaluation_results")
          .where({ id: existing.id })
          .update(payload)
      } else {
        await trx("evaluation_results").insert({
          ...whereCond,
          topic_id: ind.topic_id,
          ...payload,
          created_at: new Date()
        })
      }

      savedCount++
    }

    await trx.commit()

    res.json({
      success: true,
      message: savedCount > 0
        ? "ประเมินเสร็จเรียบร้อยแล้ว"
        : "ไม่มีข้อมูลให้บันทึก"
    })
  } catch (err) {
    await trx.rollback()
    console.error(err)
    res.status(500).json({ error: err.message })
  }
}