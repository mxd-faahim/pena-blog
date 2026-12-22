module.exports = [
  {
    title: "What really happens when you press the login button",
    photo: "/samples/login.svg",
    categories: ["Web", "Security"],
    description: `You type your email and password, press the button, and the site knows it is you. Behind that one second, a few things happen in order.

First, the browser sends your email and password to the server. This trip is protected by HTTPS, so people sharing your Wi-Fi can't read it.

Next, the server looks for your email in the database. It doesn't find your password there, because a good site never stores it. It stores a hash, which is a scrambled version that can't be turned back. The server scrambles what you typed in the same way and compares the two results.

If they match, the server makes a token. Think of it as a wristband at an event: once you have it, nobody asks for your ticket at every door. The browser keeps this token in a cookie and shows it with each request.

After a few days the token expires, and you log in again. That is not the site being annoying. It means a stolen token stops working on its own.

This blog works in exactly this way. You can read the code in the auth route of the project.`,
  },
  {
    title: "MongoDB for people who only know tables",
    photo: "/samples/documents.svg",
    categories: ["Database", "MongoDB"],
    description: `If you learned SQL first, MongoDB looks strange for about a day. Then one idea makes it simple: a document is a form that somebody filled in.

In a SQL table, every row has the same columns. In MongoDB, each document is its own form. One post can have a picture and another can leave it out, and nothing breaks.

A blog post with three categories needs three tables in a textbook SQL design: posts, categories, and one that joins them. In MongoDB, the categories are a list written inside the post itself. You ask for the post and everything comes together.

So should you always use it? No. When your data has many strict connections, such as orders, payments and stock, SQL keeps you safe. When your data is mostly read as one whole thing, like a post, a document fits well.

A good habit is to ask how the page will read the data before deciding how to store it.`,
  },
  {
    title: "A small debugging routine that saves hours",
    photo: "/samples/debug.svg",
    categories: ["Learning", "Web"],
    description: `When something breaks, the first feeling is to change random lines and hope. Here is a calmer routine.

Read the error message fully, including the file name and the line number. Most messages already say what is wrong, but we stop reading at the word "Error".

Then find which side is broken. Open the Network tab in the browser and look at the request. If the status is 200, the server did its job and the problem is in your page. If it is 400 or 500, look at the server.

Next, check your assumptions with one console.log. Print the value just before the line that fails. Very often it is undefined, and now you know where to look.

Change one thing at a time. If you change five things and it works, you have learned nothing and you may have added a new bug.

Finally, say the problem out loud to a friend. Half the time you will find the answer before you finish the sentence.`,
  },
  {
    title: "Why your page looks broken on a phone",
    photo: "/samples/phone.svg",
    categories: ["CSS", "Design"],
    description: `You finish a page, it looks great on your laptop, and then you open it on your phone. Everything runs off the side.

The usual reason is a fixed width. A box that is 900 pixels wide can't fit in a screen that is 390 pixels wide. Use max-width in place of width, and let the box shrink.

The second reason is a row that refuses to break. Three cards side by side are fine on a laptop. On a phone they should stack. With flexbox, one line does it: flex-wrap: wrap.

The third reason is pictures. Give every picture max-width: 100% and it will never be wider than its parent.

Design for the phone first and then add space for bigger screens. It is much easier to spread things out than to squeeze them in.`,
  },
  {
    title: "Write about what you learned today",
    categories: ["Writing", "Learning"],
    description: `You don't need to be an expert to write a blog. The best person to explain something is often the one who understood it last week, because they still remember what was confusing.

Start with one question you had today. Write how you would answer it for a friend in the next bench. Use the words you would use in the canteen, not the words in the textbook.

Keep it short. Five clear paragraphs are better than fifteen that nobody finishes.

Then publish it. The next time you forget the answer, you will search for it and find your own post.

These sample posts are here so the page isn't empty. Make an account, press Write, and add yours on top.`,
  },
];
