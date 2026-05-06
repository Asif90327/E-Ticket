// Initialize Firebase
const db = firebase.firestore();
const auth = firebase.auth();

// Train search functionality
document.getElementById('searchTrainBtn').addEventListener('click', function () {
    const source = document.getElementById('user-source').value;
    const destination = document.getElementById('user-destination').value;
    const travelDate = document.getElementById('travelDate').value;

    if (source && destination && travelDate) {
        db.collection("trains").where("source", "==", source).where("destination", "==", destination)
        .get().then(querySnapshot => {
            const trainList = document.getElementById('trainList');
            trainList.innerHTML = ''; // Clear previous results

            if (querySnapshot.empty) {
                trainList.innerHTML = '<p>No trains available for the selected route and date.</p>';
            } else {
                querySnapshot.forEach(doc => {
                    const trainData = doc.data();
                    const trainCard = document.createElement('div');
                    trainCard.classList.add('train-card');
                    trainCard.innerHTML = `
                        <h2>${trainData.trainName}</h2>
                        <p>Source: ${trainData.source}</p>
                        <p>Destination: ${trainData.destination}</p>
                        <p>Departure: ${trainData.departureTime}</p>
                        <p>Arrival: ${trainData.arrivalTime}</p>
                        <button class="bookTrainBtn" data-id="${doc.id}">Book Train</button>
                    `;
                    trainList.appendChild(trainCard);
                });

                // Add booking functionality
                document.querySelectorAll('.bookTrainBtn').forEach(button => {
                    button.addEventListener('click', function () {
                        const trainId = this.dataset.id;
                        bookTrain(trainId);
                    });
                });
            }
        });
    } else {
        alert('Please fill all fields.');
    }
});

// Book train functionality
function bookTrain(trainId) {
    const user = firebase.auth().currentUser;
    if (user) {
        db.collection("bookings").add({
            userId: user.uid,
            trainId: trainId,
            bookingDate: firebase.firestore.Timestamp.now()
        }).then(() => {
            alert('Train booked successfully!');
        }).catch(error => {
            console.error("Error booking train: ", error);
        });
    } else {
        alert('Please login to book a train.');
    }
}

// Fetch user bookings
document.getElementById('bookingsLink').addEventListener('click', function () {
    const user = firebase.auth().currentUser;
    if (user) {
        db.collection("bookings").where("userId", "==", user.uid)
        .get().then(querySnapshot => {
            const bookingList = document.getElementById('bookingList');
            bookingList.innerHTML = '';

            if (querySnapshot.empty) {
                bookingList.innerHTML = '<p>No bookings found.</p>';
            } else {
                querySnapshot.forEach(doc => {
                    const bookingData = doc.data();
                    const bookingCard = document.createElement('div');
                    bookingCard.classList.add('booking-card');
                    bookingCard.innerHTML = `
                        <p>Train ID: ${bookingData.trainId}</p>
                        <p>Booking Date: ${bookingData.bookingDate.toDate()}</p>
                    `;
                    bookingList.appendChild(bookingCard);
                });
            }
        });
    } else {
        alert('Please login to view bookings.');
    }
});

// Profile section (placeholder, can add edit functionality)
document.getElementById('profileLink').addEventListener('click', function () {
    const user = firebase.auth().currentUser;
    if (user) {
        document.getElementById('userProfile').innerHTML = `
            <p>Name: ${user.displayName}</p>
            <p>Email: ${user.email}</p>
        `;
    }
});
