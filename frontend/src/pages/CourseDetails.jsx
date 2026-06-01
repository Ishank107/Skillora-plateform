import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CourseSkeleton } from '../components/SkeletonLoader';
import Modal from '../components/Modal';
import { PlayCircle, ShieldCheck, Clock, Award } from 'lucide-react';

function CourseDetails({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [enrollError, setEnrollError] = useState('');
  const [isEnrolling, setIsEnrolling] = useState(false);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`/api/courses/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        setCourse(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id]);

  const handleEnrollClick = () => {
    if (!user) {
      navigate('/login');
    } else if (course.isEnrolled) {
      navigate(`/learn/${id}`);
    } else {
      setIsModalOpen(true);
    }
  };

  const confirmEnrollment = async () => {
    if (course.isPaid) {
      return handlePayment();
    }
    
    setIsEnrolling(true);
    setEnrollError('');
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/enrollments', { courseId: id }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsModalOpen(false);
      navigate(`/learn/${id}`);
    } catch (err) {
      setEnrollError(err.response?.data?.error || 'Failed to enroll');
      setIsEnrolling(false);
    }
  };

  const handlePayment = async () => {
    setIsEnrolling(true);
    setEnrollError('');
    try {
      const token = localStorage.getItem('token');
      // 1. Create order
      const orderRes = await axios.post('/api/payments/create-order', { courseId: id }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const order = orderRes.data;

      // 2. Open Razorpay
      const options = {
        key: 'rzp_test_RGJbfhsGalIzgh',
        amount: order.amount,
        currency: order.currency,
        name: "Skillora",
        description: course.title,
        order_id: order.id,
        handler: async function (response) {
          try {
            await axios.post('/api/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              courseId: id
            }, {
              headers: { Authorization: `Bearer ${token}` }
            });
            setIsModalOpen(false);
            navigate(`/learn/${id}`);
          } catch (err) {
            setEnrollError('Payment verification failed.');
            setIsEnrolling(false);
          }
        },
        prefill: {
          name: user.name,
          email: user.email
        },
        theme: { color: "#4f46e5" }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response){
        setEnrollError(response.error.description);
        setIsEnrolling(false);
      });
      rzp.open();
    } catch (err) {
      setEnrollError(err.response?.data?.error || 'Failed to initialize payment');
      setIsEnrolling(false);
    }
  };

  if (loading) return <div className="grid"><CourseSkeleton /></div>;
  if (!course) return <div className="title-center">Course not found</div>;

  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', padding: '2rem', background: 'var(--surface-color)', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '3rem' }}>
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 500px' }}>
            <span style={{ display: 'inline-block', padding: '0.25rem 0.75rem', background: '#eff6ff', color: 'var(--primary-color)', borderRadius: '999px', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1rem' }}>
              {course.category}
            </span>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', lineHeight: 1.2 }}>{course.title}</h1>
            <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', marginBottom: '2rem' }}>{course.description}</p>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
              <img src={course.instructor.avatarUrl || `https://ui-avatars.com/api/?name=${course.instructor.name}`} alt="Instructor" style={{ width: '50px', height: '50px', borderRadius: '50%' }} />
              <div>
                <div style={{ fontWeight: 600 }}>{course.instructor.name}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Lead Instructor</div>
              </div>
            </div>

            <button onClick={handleEnrollClick} className="btn" style={{ padding: '1rem 3rem', fontSize: '1.1rem' }}>
              {course.isEnrolled ? 'Resume Learning' : (course.isPaid ? `Enroll Now for ₹${course.price}` : 'Enroll Now for Free')}
            </button>
          </div>

          <div style={{ flex: '1 1 350px' }}>
            <img src={course.thumbnailUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800'} alt="Course" style={{ width: '100%', borderRadius: '8px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '3rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '2 1 600px' }}>
          <h2 style={{ marginBottom: '1.5rem' }}>Course Content</h2>
          <div style={{ background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden' }}>
            <div style={{ padding: '1rem 1.5rem', background: '#f8f9fa', borderBottom: '1px solid var(--border-color)', fontWeight: 600 }}>
              {course.lessons?.length || 0} Lessons
            </div>
            {course.lessons?.map(lesson => (
              <div key={lesson.id} style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <PlayCircle size={20} color="var(--primary-color)" />
                <span style={{ fontWeight: 500 }}>{lesson.orderIndex}. {lesson.title}</span>
              </div>
            ))}
            {(!course.lessons || course.lessons.length === 0) && (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Curriculum is being prepared.</div>
            )}
          </div>
        </div>

        <div style={{ flex: '1 1 300px' }}>
          <h2 style={{ marginBottom: '1.5rem' }}>What's Included</h2>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <li style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}><ShieldCheck color="var(--success)" /> Full lifetime access</li>
            <li style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}><Clock color="var(--primary-color)" /> Learn at your own pace</li>
            <li style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}><Award color="var(--warning)" /> Certificate of completion</li>
          </ul>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Confirm Enrollment">
        <p style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
          You are about to enroll in <strong>{course.title}</strong>. 
          {course.isPaid ? ` This course costs ₹${course.price}. You will be redirected to our secure payment gateway.` : ' This course is completely free.'}
        </p>
        {enrollError && <div style={{ color: 'var(--danger)', marginBottom: '1rem', fontSize: '0.9rem' }}>{enrollError}</div>}
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
          <button className="btn btn-outline" onClick={() => setIsModalOpen(false)}>Cancel</button>
          <button className="btn" onClick={confirmEnrollment} disabled={isEnrolling}>{isEnrolling ? 'Processing...' : (course.isPaid ? 'Proceed to Payment' : 'Confirm Enrollment')}</button>
        </div>
      </Modal>
    </div>
  );
}

export default CourseDetails;
