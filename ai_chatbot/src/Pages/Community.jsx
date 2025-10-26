import React, { useEffect, useState } from 'react';
import { useAppContext } from '../Context/AppContext';
import Loading from './Loading';
import toast from 'react-hot-toast'; // Make sure this is imported

const Community = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const { axios } = useAppContext();

  const fetchImages = async () => {
    try {
      const { data } = await axios.get('/api/user/published-images');
      if (data.success) {
        setImages(data.images);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchImages();
  }, []);

  if (loading) return <Loading />;

  return (
    <div className='p-6 pt-12 xl:px-12 2xl:px-20 w-full mx-auto h-full overflow-y-scroll'>
      <h2 className='text-xl font-semibold mb-6 text-gray-800 dark:text-purple-100 '>Community Images</h2>
      {images.length > 0 ? (
        <div className='flex flex-wrap gap-5 justify-center max-sm'>
          {images.map((image) => (
            <a 
              href={image.imageUrl} 
              className='relative group block rounded-lg overflow-hidden border border-gray-200 dark:border-purple-700 shadow-sm hover:shadow-md transition-shadow duration-300' 
              target='_blank' 
              // Use a stable key like imageUrl instead of index
              key={image.imageUrl} 
              rel="noopener noreferrer"
            >
              <img 
                src={image.imageUrl} 
                alt="Published community" 
                className='w-full h-40 md:h-50 2xl:h-62 object-cover group-hover:scale-105 transition-transform duration-300 ease-in-out' 
              />
              <p className='absolute bottom-0 right-0 text-xs bg-black/50 backdrop-blur text-white px-4 py-1 rounded-tl-xl opacity-0 group-hover:opacity-100 transition duration-300 '>
                Created By {image.userName}
              </p>
            </a>
          ))}
        </div>
      ) : (
        <p className='text-gray-600 dark:text-purple-200 mt-10 text-center'>
          No images published yet. Be the first one to publish an image!
        </p>
      )}
    </div>
  );
};

export default Community;