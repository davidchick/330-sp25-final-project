import { useState, useEffect, useContext } from 'react';
import { Link } from "react-router-dom";
import { AuthToken } from './AuthToken';
import AddStore from './AddStore';
import { API_URL } from './api';

function Stores() {
  const [stores, setStores] = useState([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const { authToken } = useContext(AuthToken);



  useEffect(() => {

    fetch(`${API_URL}/stores`)
      .then(res => res.json())
      .then((obj) => {
        if (obj) {
          setStores(obj);
        }
      })

  }, [refreshTrigger]);

  const handleStoreAdded = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <>

      <h2>Stores</h2>

      <ul>
        {Boolean(stores) && stores.map(store => <li key={store._id}><Link to={String(store._id)}>{store.name}</Link>, {store.location}</li>)}
      </ul>

      <AddStore onStoreAdded={handleStoreAdded} />

    </>
  )
}

export default Stores;
