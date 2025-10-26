import React, { useState, useEffect } from 'react';
import { dummyPlans } from '../assets/assets'; // dummyChats was unused
import Loading from './Loading';
import { useAppContext } from '../Context/AppContext';
import toast from 'react-hot-toast';
const Credits = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const { token, axios } = useAppContext();
  const fetchPlans = async () => {
    // In a real app, you would fetch from an API here
    try {
      const { data } = await axios.get('/api/credit/plan', { headers: { Authorization: token } })
      if (data.success) {
        setPlans(data.plans);
      }
      else {
        toast.error(data.message || "failed to fetch plans");
      }
    } catch (error) {
      toast.error(error.message);
    }
    setLoading(false);
  };
  const purchasePlan = async (planId) => {
    try {
      const { data } = await axios.post('/api/credit/purchase', { planId }, { headers: { Authorization: token } })
      if (data.success) {
        window.location.href = data.url;
      }
      else {
        toast.error(data.message);
      }
    }
    catch (error) {
      toast.error(error.message);
    }
  };
  useEffect(() => {
    fetchPlans();
  }, []);

  if (loading) return <Loading />;

  return (
    <div className='max-w-7xl h-screen overflow-y-scroll mx-auto px-4 sm:px-6 lg:px-8 py-12'>
      <h2 className='text-3xl font-semibold text-center mb-10 xl:mt-20 text-gray-800 dark:text-white'>Credit Plans</h2>
      <div className='flex flex-wrap justify-center items-stretch gap-8'> {/* Added items-stretch */}
        {plans.map((plan) => (
          // KEY: The card itself is a vertical flex container
          <div
            key={plan.id}
            className={`border border-gray-200 dark:border-purple-700 rounded-lg p-6 min-w-[300px] shadow hover:shadow-lg transition-shadow flex flex-col ${plan.id === "pro" ? "bg-purple-50 dark:bg-purple-900" : "bg-white dark:bg-transparent"}`}
          >
            {/* KEY: This div grows to fill all available space, pushing the button down */}
            <div className='flex-1'>
              <h3 className='text-xl font-semibold text-gray-900 dark:text-white mb-2'>{plan.name}</h3>
              <p className='text-2xl font-bold text-purple-600 dark:text-purple-300 mb-4'>
                ${plan.price}
                <span className='text-base font-normal text-gray-600 dark:text-purple-200'> / {plan.credits}</span>
              </p>
              <ul className='list-disc list-inside text-sm text-gray-700 dark:text-purple-200 space-y-1'>
                {plan.features.map((feature, index) => (
                  <li key={index}>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            {/* This button will always be at the bottom because the div above it has "flex-1" */}
            <button onClick={() => toast.promise(purchasePlan(plan._id), { loading: 'processing...' })} className='mt-6 bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white font-medium py-2 rounded transition-colors cursor-pointer'>
              Buy Now
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Credits;