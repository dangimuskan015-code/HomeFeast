
import { useState } from 'react'

function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const subject = encodeURIComponent(formData.subject)
    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`
    )

    window.location.href =
      `mailto:dangimuskan015@gmail.com?subject=${subject}&body=${body}`
  }

  return (
    <div className="contact-page">

      <section className="contact-hero">
        <p className="tagline">LET'S CONNECT</p>
        <h1>We'd Love to Hear From You.</h1>
        <p>
          Have a question, an idea or want to become a home cook?
          Let's start a conversation.
        </p>
      </section>

      <section className="contact-container">

        <div className="contact-info">
          <p className="tagline">GET IN TOUCH</p>
          <h2>Let's Talk About Food!</h2>

          <p>
            Whether you are looking for homemade meals or
            interested in joining our home cook community,
            feel free to reach out.
          </p>

          <div className="contact-detail">
            <span>✉️</span>
            <div>
              <h3>Email Us</h3>
              <a href="mailto:dangimuskan015@gmail.com">
                dangimuskan015@gmail.com
              </a>
            </div>
          </div>

          <div className="contact-detail">
            <span>🍲</span>
            <div>
              <h3>For Home Cooks</h3>
              <p>
                Interested in showcasing your homemade food?
                Contact us to know more.
              </p>
            </div>
          </div>

          <div className="contact-detail">
            <span>💬</span>
            <div>
              <h3>Feedback & Suggestions</h3>
              <p>
                Your feedback can help us make HomeFeast better.
              </p>
            </div>
          </div>
        </div>

        <div className="contact-form-container">
          <h2>Send Us a Message</h2>
          <p>Fill in the details below to get in touch.</p>

          <form onSubmit={handleSubmit} className="contact-form">

            <label>Your Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <label>Your Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label>Subject</label>
            <input
              type="text"
              name="subject"
              placeholder="What is this about?"
              value={formData.subject}
              onChange={handleChange}
              required
            />

            <label>Your Message</label>
            <textarea
              name="message"
              placeholder="Write your message here..."
              rows="5"
              value={formData.message}
              onChange={handleChange}
              required
            />

            <button type="submit" className="primary-btn">
              Send Message →
            </button>

          </form>

          <p className="form-note">
            Your email application will open with your message ready to send.
          </p>
        </div>

      </section>

    </div>
  )
}

export default Contact
