const API_URL = "http://localhost:8082/api/v1/";
let params = ["cs", "cpp"];

async function GetUserByElem(element) {
  try {
    const res = await fetch(`${API_URL}users?stacks=${element}`);
    const data = await res.json();

    const Users = data["DB_response"];
    return Users;
  } catch (err) {
    console.error(err);
    return null;
  }

  /*
  const Users = data['DB_response'].map(user => {
    if (user.stacks.includes(element)) {
      return user;
    }
  });*/
}

async function GetUsersArray(params) {
  const UsersArray = [];
  try {
    for (let i = 0; i < params.length; i++) {
      const users = await GetUserByElem(params[i]);
      UserArray = users.map((user) => {
        UsersArray.push(user);
        return user;
      });
    }
  } catch (err) {
    console.error(err);
  }

  return FilterUsersArray(UsersArray);
}

function FilterUsersArray(UsersArray) {
  const newUsersArray = UsersArray.filter((user, index, array) => {
    for (let i = 0; i < array.length; i++) {
      return !(user["userID"] === array[i]["userID"] && index !== i);
    }
  });

  return newUsersArray;
}

//GetUserByElem('cs').then(r => console.log(r));

GetUsersArray(params).then((r) => console.log(r));
