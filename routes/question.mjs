import { Router } from "express";
import connectionPool from "../utils/db.mjs";
import { validateCreateQuestionData } from "../middleware/post.validation.mjs";
import { validateCreateAnswerData } from "../middleware/post.validation.mjs";


const questionRouter = Router()


questionRouter.post("/",[validateCreateQuestionData], async (req, res) => {
    const newQuestion = {
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
    };
  
    let results;
    console.log("New Question:", newQuestion);
  
    try {
      results = await connectionPool.query(
        `insert into questions (title, description, category)
         values ($1, $2, $3)
         returning *`,
        [         
          newQuestion.title,
          newQuestion.description,
          newQuestion.category,
        ]
      );
    } catch{
      return res.status(500).json({
        message: "Unable to create question.",
      });
    }
  
    if (!results.rows[0]) {
      return res.status(400).json({
        message: "Invalid request data.",
      });
    }
  
    return res.status(201).json({
      message: "Question created successfully.",
    });
  });

questionRouter.get("/", async (req, res) => {
    let results;
  
    try {
      results = await connectionPool.query(
        `select * from questions`
      );
    } catch {
      return res.status(500).json({
        message: "Unable to fetch questions.",
      });
    }
    return res.status(200).json({
      data: results.rows,
    });
  });
  
questionRouter.get('/search', async (req, res) => {
  
    try {
        const title = req.query.title;
        const category = req.query.category;

        let query = 'select * from questions';
        let values = [];

        if (title && category) {
            query += ' where title ilike $1 and category ilike $2';
            values = [`%${title}%`, `%${category}%`];
        } else if (title) {
            query += ' where title ilike $1';
            values = [`%${title}%`];
        } else if (category) {
            query += ' where category ilike $1';
            values = [`%${category}%`];
        }

        const results = await connectionPool.query(query, values);

        return res.status(200).json({
            data: results.rows,
        });
    }
    catch {
        return res.status(500).json({
            message: "Unable to fetch a question.",
        });
    }
})

questionRouter.get("/:questionId", async (req, res) => {
    const questionIdFromClient = req.params.questionId;
  
    let results
    try{
      results = await connectionPool.query(
        `
        select * from questions where id=$1`,
        [questionIdFromClient]
      );
      if (!results.rows[0]) {
        return res.status(404).json({
          message: "Question not found.",
        });
      }
    }catch{
      return res.status(500).json({
        message: "Unable to fetch questions.",
      });
    }
    return res.status(200).json({
      data: results.rows[0],
    });
  });

questionRouter.put("/:questionId", async (req, res) => {
    const questionIdFromClient = req.params.questionId;
    const updatedQuestion = { ...req.body};
    let results
    try{
      results = await connectionPool.query(
        `
        update questions
        set title = $2,
              description = $3,
              category = $4
        where id = $1
        RETURNING *
          `,
          [
            questionIdFromClient,
            updatedQuestion.title,
            updatedQuestion.description,
            updatedQuestion.category,
          ]
      );
  
      if (!results.rows[0]) {
        return res.status(404).json({
          message: "Question not found.",
        });
      }
  
    }catch{
      return res.status(500).json({
        message: "Unable to fetch questions.",
      });
    }
  return res.status(200).json({
      message: "Question updated successfully.",
    });
  });

questionRouter.delete("/:questionId", async (req, res) => {

    const questionIdFromClient = req.params.questionId
    let results
  try{
    results = await connectionPool.query(
      `delete from questions
      where id = $1
      RETURNING *`,
      [questionIdFromClient]
  )
  if (!results.rows[0]) {
    return res.status(404).json({
      message: "Question not found.",
    });
  }
  }catch{
    return res.status(500).json({
      message: "Unable to delete question.",
    });
  }
    return res.status(200).json({
        message: "Question post has been deleted successfully.",
      });
    })

questionRouter.get("/:questionId/answers", async (req, res) => {
        const questionId = +req.params.questionId;
      
        try {
          const results = await connectionPool.query(
            `SELECT * FROM answers WHERE question_id = $1`,
            [questionId]
          );
      
          if (results.rows.length === 0) {
            return res.status(404).json({
              message: "Question not found.",
            });
          }
      
          return res.status(200).json({
            data: results.rows,
          });
        } catch{
            return res.status(500).json({
            message: "Unable to fetch answers.",
          });
        }
      });
      
questionRouter.post("/:questionId/answers",[validateCreateAnswerData], async (req, res) => {
        const questionId = +req.params.questionId;
        const { content } = req.body;
      
        try {
          const questionCheck = await connectionPool.query(
            `SELECT id FROM questions WHERE id = $1`,
            [questionId]
          );
      
          if (questionCheck.rows.length === 0) {
            return res.status(404).json({
              message: "Question not found.",
            });
          }
      
          const results = await connectionPool.query(
            `INSERT INTO answers (question_id, content)
             VALUES ($1, $2) RETURNING *`,
            [questionId, content]
          );
      
          return res.status(201).json({
            message: "Answer created successfully.",
            data: results.rows[0],
          });
        } catch {
          return res.status(500).json({
            message: "Unable to create answer.",
          });
        }
      });
      
questionRouter.delete("/:questionId/answers", async (req, res) => {
        const questionId = +req.params.questionId;
      
        try {
          const check = await connectionPool.query(
            `SELECT id FROM answers WHERE question_id = $1`,
            [questionId]
          );
      
          if (check.rows.length === 0) {
            return res.status(404).json({
              message: `Question not found.`,
            });
          }
      
          await connectionPool.query(
            `DELETE FROM answers WHERE question_id = $1`,
            [questionId]
          );
      
          return res.status(200).json({
            message: "All answers for the question have been deleted successfully.",
          });
        } catch{
          return res.status(500).json({
            message: "Unable to delete answers.",
          });
        }
      });
      
export default questionRouter