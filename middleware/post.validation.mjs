 export const validateCreateQuestionData = (req, res, next) => {
  
    if (!req.body.title) {
        return res.status(400).json({
            message: "กรุณาส่งข้อมูล Title เข้ามาด้วย"
        })
      }
      
      if (!req.body.description) {
        return res.status(400).json({
            message: "กรุณาส่งข้อมูล Description เข้ามาด้วย"
        })
      }
      
      if (!req.body.category) {
        return res.status(400).json({
            message: "กรุณาส่งข้อมูล Category เข้ามาด้วย"
        })
      } 
    next()
    
}
export const validateCreateAnswerData = (req, res, next) => {
    if (req.body.content.length > 300) {
        return res.status(400).json({
             message: "กรุณาส่งข้อมูล Content ตามที่กำหนดไม่เกิน 300 ตัวอักษร"
         })
}
next()
}
